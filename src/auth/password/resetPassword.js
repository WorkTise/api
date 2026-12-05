const { validatePassword, hashPassword } = require("../../fun/commons");
const { sendOTP } = require("../../services/sendOTP");
const { verifyOTP } = require("../verifyOTP");
const bcrypt = require("bcrypt");


async function resetPassword(req, db, newPassword, isSendOTP, username, usernameType) {
    const users = db.collection("users");
    const userExist = await users.findOne({ [usernameType]: username })
    if (!userExist) {
        return { status: false, message: "No Account Found" };
    }
    if (userExist.loginMethod == "google") {
         return { status: false, message: "Cannot reset password of account created with google account" };
    }
    if (isSendOTP) {
        const sendOTPMail = await sendOTP(req, db, usernameType, "reset")
        return {
            status: sendOTPMail.status,
            message: sendOTPMail.message
        }
    } else {
        const verifyOTP = await verifyForgotOTP(req, db, newPassword, username, usernameType)
        return {
            status: verifyOTP.status,
            message: verifyOTP.message
        }
    }
}


async function verifyForgotOTP(req, db, newPassword, username, usernameType) {

    const verifyWithOTP = await verifyOTP(req, db, false)
    if (!verifyWithOTP.status) {
        return {
            status: false,
            message: String(verifyWithOTP.message)
        }
    }
    var verifyOTPreturn = verifyWithOTP.message.split(",")

    const passwordValidate = validatePassword(newPassword)
    if (!passwordValidate.valid) {
        return {
            status: false,
            message: passwordValidate.errors.join(",")
        };
    }

    const users = db.collection("users");
    const userInfo = await users.findOne({ [usernameType]: username })
    if (!userInfo) {
        return {
            status: false,
            message: "Some Problem at our end, User not exists,code: UNFUDB002"
        };
    }

    const reusingPassword = await bcrypt.compare(
        newPassword,
        userInfo.password.hash
    )
    if (reusingPassword) {
        return {
            status: false,
            message: "Cannot use Old Password"
        };
    }
    const now = new Date()
    const passwordHash = await hashPassword(newPassword)
    const updatePassword = await users.updateOne(
        { _id: userInfo._id },
        {
            $set: {
                password: {
                    hash: passwordHash,
                    updatedAt: now,
                    failedAttempts: 0,
                }
            }
        }
    )

    if (!updatePassword) {
        return {
            status: false,
            message: "Cannot Update Password"
        };
    }
    const otpDb = db.collection("OTP")
    const consumed = await otpDb.deleteOne({
        _id: new ObjectId(verifyOTPreturn[0]),
        [usernameType]: username
    });


    const votpDb = db.collection("verifiedOTP")
    const vconsumed = await votpDb.deleteOne({
        _id: new ObjectId(verifyOTPreturn[1]),
        [usernameType]: username
    });

    if (!consumed || !vconsumed) {
        return {
            status: true,
            message: "Password Updated Successfully,OTP cannot be consumed"
        };
    } else {
        return {
            status: true,
            message: "Password Updated Successfully"
        }
    }


}

module.exports = { resetPassword }