const { OAuth2Client } = require("google-auth-library");
const crypto = require("node:crypto");
const { welcomeMail } = require("../src/config/mailBody");
require("dotenv").config();

const googleClient = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID
);

async function continueWithGoogle(req, res) {
    const db = req.app.locals.db;
    const devID = req.body.devID

    if (!devID) {
        res.json({
            status: false,
            message: "Device ID not defined aka devID"
        })
    }
    const lat = req.body.lat
    const long = req.body.long
    const credentials = req.body.credentials;
    if (!credentials) {
        res.json({
            status: false,
            message: "Google Account Credentials Not given"
        })
        return
    }

    const ticket = await googleClient.verifyIdToken({
        idToken: credentials.idToken,
        audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();

    if (!payload || !payload.sub) {
        res.json({
            status: false,
            message: "Invalid Google account"
        })
        return
    }

    const users = db.collection("users");

    let googleUser = await users.findOne({
        "google.sub": payload.sub,
        email: payload.email
    });
    let googleUserID
    if (!googleUser) {
        const newUser = {
            email: payload.email,
            name: payload.name,
            picture: payload.picture,
            google: {
                sub: payload.sub
            },
            loginMethod: "google",
            verifiedAt: new Date()
        };
        const result = await users.insertOne(newUser);
        if (!result) {
            res.json({
                status: false,
                message: "Cannot Create Google Account, Try Later"
            })
            return
        }

        googleUserID = result.insertedId
    } else {
        googleUserID = googleUser._id
    }
    const now = new Date()
    const loginSessionDB = db.collection("sessions")
    const loginExists = await loginSessionDB.findOne({ userID: googleUserID, devID: devID })
    const sessionId = crypto.randomBytes(32).toString("base64url");
    const sessionHash = crypto
        .createHash("sha256")
        .update(sessionId)
        .digest("hex");

    if (loginExists) {
        const update = loginSessionDB.updateOne(
            { userID: googleUserID },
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
            message: userInfo._id.toString() + "," + String(sessionId) + "," + "old"
        })
        welcomeMail(payload.email, "google")
        return

    } else {
        const newLoginSession = await loginSessionDB.insertOne({
            userID: googleUserID,
            hash: String(sessionHash),
            devID: devID,
            logDate: now,
            lastSeen: {
                lat: lat,
                long: long,
                time: now
            }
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
            message: googleUserID.toString() + "," + String(sessionId) + "," + "new"
        })
        welcomeMail(payload.email, "google")
        return
    }


}

module.exports = { continueWithGoogle }