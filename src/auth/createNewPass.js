const bcrypt = require("bcrypt");
const { validatePassword } = require("../fun/password")
async function hashPassword(password) {
    const saltRounds = 12;
    return await bcrypt.hash(password, saltRounds);
}
async function createNewPass(db, newPassword, email) {
    const vOTP = db.collection("verifiedwithOTP")

    const userInfo = await vOTP.findOne({ email: email, purpose: "registration" })
    if (!userInfo) {
        return {
            status: false,
            message: "Re-verify with OTP"
        };
    }
    const now = new Date()
    const vConsumed = await vOTP.deleteOne({ _id: userInfo._id, purpose: "registration" });
    if (!vConsumed) {
        return {
            status: false,
            message: "Problem At Our End"
        };
    }
    if (userInfo.expiresAt <= now.getTime()) {
        return {
            status: false,
            message: "Re-verify with OTP"
        };
    }
    const passwordValidate = await validatePassword(newPassword)
    if (!passwordValidate.valid) {
        return {
            status: false,
            message: passwordValidate.errors.join(",")
        };
    }
    const users = db.collection("users");
    const userCreated = users.insertOne(
        {
            email: email,
            verifiedAt: userInfo.verifiedAt,
            loginMethod: "password"
        }
    )
    if (!userCreated) {
        return {
            status: false,
            message: "Problem At our End"
        };
    }

    const passHash = await hashPassword(newPassword)
    const credentials = db.collection("credentials")
    const passCreated = credentials.insertOne({
        userID: userCreated._id,
        passwordHash: passHash,
        updatedAt: now,
        failedAttempts: 0,
    })

    if (!passCreated) {
        return {
            status: false,
            message: "Password Not Created"
        };
    } else {
        return {
            status: true,
            message: "Password Created"
        };
    }
}

module.exports = { createNewPass }