const { welcomeMail } = require("../../config/mailBody");
const { TIME, SECURITY } = require("../../config/vars");
const { validatePassword, hashPassword } = require("../../fun/commons")
const crypto = require("node:crypto")

async function createNewPass(db, newPassword, email, devID, long, lat) {
    const vOTP = db.collection("verifiedOTP")

    const userInfo = await vOTP.findOne({ email: email, purpose: "registration" })
    if (!userInfo) {
        return {
            status: false,
            message: "Re-verify with OTP"
        };
    }
    const now = new Date()

    if (userInfo.expiresAt <= now.getTime()) {
        return {
            status: false,
            message: "Re-verify with OTP"
        };
    }
    const passwordValidate = validatePassword(newPassword)
    if (!passwordValidate.valid) {
        return {
            status: false,
            message: passwordValidate.errors.join(",")
        };
    }
    const passHash = await hashPassword(newPassword)
    const users = db.collection("users");
    const userCreated = await users.insertOne(
        {
            email: email,
            verifiedAt: userInfo.verifiedAt,
            loginMethod: "password",
            password: {
                hash: passHash,
                updatedAt: now,
                failedAttempts: 0
            }
        }
    )
    if (!userCreated) {
        return {
            status: false,
            message: "Problem At our End"
        };
    }
    await vOTP.deleteOne({ _id: userInfo._id, purpose: "registration" });

    //Automatic Login on account creation
    const sessionId = crypto.randomBytes(32).toString("base64url");
    const sessionHash = crypto
        .createHash("sha256")
        .update(sessionId)
        .digest("hex");

    const loginSession = db.collection("sessions")
    const sessionCreated = await loginSession.insertOne({
        userID: userCreated.insertedId,
        hash: sessionHash,
        devID: devID,
        logDate: now,
        lastSeen: {
            lat: lat,
            long: long,
            time: now
        }
    })
    if (!sessionCreated) {
        welcomeMail(email, "email")
        return {
            status: false,
            message: "Cannot log in"
        }
    }

    welcomeMail(email, "email")
    return {
        status: true,
        message: String(userCreated.insertedId) + "," + String(sessionId)
    }

}

module.exports = { createNewPass }