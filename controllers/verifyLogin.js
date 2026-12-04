const { verifyOTP } = require("../src/auth/verifyOTP");
const crypto = require("node:crypto")
async function verifyLoginController(req, res) {
    const now = new Date()
    const db = req.app.locals.db;
    if (req.body == undefined) {
        res.json({ status: false, message: "Body not defined" })
        return
    }
    const devID = req.body.devID
    if (!devID) {
        res.json({
            status: false,
            message: "Device ID not defined aka devID"
        })
        return
    }
    const otpVerified = await verifyOTP(req, db)
    if (!otpVerified.status) {
        res.json({
            status: false,
            message: otpVerified.message
        })
        return
    }

    const username = req.body.username
    const usernameType = req.body.usernameType
    const vOTPDB = db.collection("verifiedOTP")
    const consumeVOTP = await vOTPDB.deleteOne({ [usernameType]: username, purpose: "login" })
    if (!consumeVOTP) {
        res.json({
            status: false,
            message: "Some Problem at our end, Verified OTP cannot be consumed"
        })
        return
    }
    const usersDB = db.collection("users")
    const userInfo = await usersDB.findOne({
        [usernameType]: username,
    })
    if (!userInfo) {
        res.json({
            status: false,
            message: "Account Not Found"
        })
        return
    }

    var lat = req.body.lat
    var long = req.body.long
    if (!lat || !long) {
        lat = ""
        long = ""
    }
    const sessionDB = db.collection("sessions")

    const loginExists = await sessionDB.findOne({ userID: userInfo._id, devID: devID })
    const sessionId = crypto.randomBytes(32).toString("base64url");
    const sessionHash = crypto
        .createHash("sha256")
        .update(sessionId)
        .digest("hex");

    if (loginExists) {
        const update = sessionDB.updateOne(
            { userID: userInfo._id },
            {
                $set: {
                    hash: sessionHash,
                    lastSeen: {
                        lat: lat,
                        long: long,
                        time: now
                    },
                    logDate: now
                }
            }
        )
        if (!update) {
            res.json({
                status: false,
                message: "Problem in login"
            })
            return
        }
        res.json({
            status: true,
            message: userInfo._id.toString() + "," + String(sessionId)
        })
        return

    } else {
        const newLoginSession = await sessionDB.insertOne({
            userID: userInfo._id,
            hash: String(sessionHash),
            lastSeen: {
                lat: lat,
                long: long,
                time: now
            },
            logDate: now,
            devID: req.body.devID
        })
        if (!newLoginSession) {
            res.json({
                status: false,
                message: "Problem in login"
            })
            return
        }
        res.json({
            status: true,
            message: userInfo._id.toString() + "," + String(sessionId)
        })
        return
    }

}

module.exports = {
    verifyLoginController
}