const { validatePassword, hashPassword } = require("../../fun/password")
async function createNewPass(db, newPassword, email, devID, long, lat) {
    var lat = requestAnimationFrame.body.lat
    var long = 
    const vOTP = db.collection("verifiedwithOTP")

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
            passwordHash: {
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
    const loginSession = db.collection("loginSessions")
    const sessionCreated = loginSession.insertOne({
        userID: userCreated._id,
        devID: devID,
        logAt: now,
        lastSeen: {
            lat: lat,
            long: long,
            time: now
        }
    })
    if (!sessionCreated) {
        return {
            status: false,
            message: "Cannot log in"
        }
    }
    return {
        status: true,
        message: sessionCreated.insertedId.toString()
    }
}

module.exports = { createNewPass }