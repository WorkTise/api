const { validatePassword, hashPassword } = require("../../fun/password");
const { sendOTP } = require("../../services/sendOTP");
const { verifyOTP } = require("../verifyOTP");
async function resetPassword(req, db, newPassword, isSendOTP, reqEmail) {
    const users = db.collection("users");

    const userExist = await users.findOne({ email: reqEmail })
    if (!userExist) {
        return { status: false, message: "No Account Found" };
    }
    if (isSendOTP) {
        const sendOTPMail = await sendOTP(req, db, "reset")
        return {
            status: sendOTPMail.status,
            message: sendOTPMail.message
        }
    } else {
        const verifyOTP = await verifyForgotOTP(req, db, newPassword)
        return {
            status: verifyOTP.status,
            message: verifyOTP.message
        }
    }

}


async function verifyForgotOTP(req, db, newPassword) {

    const email = req.body.email?.trim().toLowerCase();
    const verifyWithOTP = await verifyOTP(req, db)
    if (!verifyWithOTP.status) {
        return {
            status: false,
            message: String(verifyWithOTP.message)
        }
    }
    const passwordValidate = validatePassword(newPassword)
    if (!passwordValidate.valid) {
        return {
            status: false,
            message: passwordValidate.errors.join(",")
        };
    }

    const users = db.collection("users");
    const userInfo = await users.findOne({ email: email })
    if (!userInfo) {
        return {
            status: false,
            message: "Some Problem at our end, User not exists,code: UNFUDB002"
        };
    }
    const cDB = db.collection("credentials");
    const userCreds = await cDB.findOne({ userID: userInfo._id })
    if (!userCreds) {
        return {
            status: false,
            message: "Some Problem at our end, User not exists,code: UNFCDB001"
        };
    }
    const now = new Date()
    const passwordHash = await hashPassword(newPassword)
    const updatePassword = await cDB.updateOne(
        { userID: userInfo._id },
        {
            $set: {
                passwordHash: passwordHash,
                updatedAt: now,
                failedAttempts: 0,
            }
        }
    )

    if (!updatePassword) {
        return {
            status: false,
            message: "Cannot Update Password"
        };
    } else {
        return {
            status: true,
            message: "Password Updated Successfully"
        }
    }


}

module.exports = { resetPassword }