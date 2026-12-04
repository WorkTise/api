const { validatePassword, hashPassword } = require("../fun/commons")
const bcrypt = require("bcrypt");
const { sendOTP } = require("../services/sendOTP");
const crypto = require("node:crypto");

async function newLogin(req, db) {
    const usernameType = req.body.usernameType
    if (!usernameType) {
        return {
            status: false,
            message: "Username Type not defined aka usernameType"
        }
    }
    const devID = req.body.devID
    if (!devID) {
        return {
            status: false,
            message: "Device ID not defined aka devID"
        }
    }

    const usingOTP = req.body.usingOTP

    if (usernameType == "email") {
        const email = req.body.email
        if (!email) {
            return {
                status: false,
                message: "Email not given"
            }
        }
        var lWithEmail = {}
        if (!usingOTP) {
            lWithEmail = createLogin(req, db, true, email, devID, usernameType)
        } else {
            lWithEmail = createLogin(req, db, false, email, devID, usernameType)
        }
        return lWithEmail
    } else if (usernameType == "google") {

    } else if (usernameType == "phone") {
        const phone = req.body.phone
        if (!phone) {
            return {
                status: false,
                message: "Phone not given"
            }
        }
        var lWithPhone = {}
        if (!usingOTP) {
            lWithPhone = createLogin(req, db, true, phone, devID, usernameType)
        } else {
            lWithPhone = createLogin(req, db, false, phone, devID, usernameType)
        }
        return lWithPhone
    } else if (usernameType == "wphone") {
        const wphone = req.body.wphone
        if (!wphone) {
            return {
                status: false,
                message: "WhatsApp Phone not given"
            }
        }
        var lWithPhone = {}
        lWithPhone = createLogin(req, db, false, wphone, devID, usernameType)
        return lWithPhone
    } else {
        return {
            status: false,
            message: "Unknown Login Method"
        }
    }

}

async function createLogin(req, db, usingPassword, loginKey, devID, loginMethod) {
    var lat = req.body.lat
    var long = req.body.long
    if (!lat || !long) {
        lat = ""
        long = ""
    }

    const users = db.collection("users")
    const userInfo = await users.findOne({ [loginMethod]: loginKey })
    if (!userInfo) {
        return {
            status: false,
            message: "Account not found"
        }
    }
    if (usingPassword) {
        const password = req.body.password
        if (!password) {
            return {
                status: false,
                message: "Password not given"
            }
        }
        const vPassword = validatePassword(password)
        if (!vPassword) {
            return {
                status: false,
                message: String(vPassword.message)
            }
        }
        try {
            const validPass = await bcrypt.compare(
                password,
                userInfo.password.hash
            );

            if (!validPass) {
                return {
                    status: false,
                    message: "Incorrect Password"
                }
            }
            const now = new Date()
            const loginSessionDB = db.collection("sessions")
            const loginExists = await loginSessionDB.findOne({ userID: userInfo._id, devID: devID })
            const sessionId = crypto.randomBytes(32).toString("base64url");
            const sessionHash = crypto
                .createHash("sha256")
                .update(sessionId)
                .digest("hex");

            if (loginExists) {
                const update = loginSessionDB.updateOne(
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
                    return {
                        status: false,
                        message: "Problem in login"
                    }
                }
                return {
                    status: true,
                    message: String(loginExists._id) + "," + userInfo._ID.toString()
                }

            } else {
                const newLoginSession = await loginSessionDB.insertOne({
                    userID: userInfo._id,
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
                    return {
                        status: false,
                        message: "Problem in login"
                    }
                }
                return {
                    status: true,
                    message: String(sessionId) + "," + userInfo._id.toString()
                }
            }

        } catch (error) {
            console.log(error)
            return {
                status: false,
                message: "Cannot login with this password"
            }
        }
    } else {
        const otpSent = await sendOTP(req, db, loginMethod, "login")
        if (!otpSent) {
            return {
                status: false,
                message: "Cannot send OTP"
            }
        }
        return {
            status: true,
            message: "OTP Sent"
        }
    }
}




module.exports = { newLogin }