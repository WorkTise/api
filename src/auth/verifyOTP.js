const bcrypt = require("bcrypt");
const { SECURITY } = require("../config/vars")

async function verifyOTP(req, db) {
    try {
        var otp = req.body.otp;
        if (!otp) {
            return {
                status: false,
                message: "OTP Required"
            };
        }
        if (!/^\d{6}$/.test(otp)) {
            return {
                status: false,
                message: "Invalid OTP Entered"
            };
        }
        const username = req.body.username
        if (!username) {
            return {
                status: false,
                message: "Email or Phone Number Required aka username:''"
            };
        }

        const usernameType = req.body.usernameType
        if (!usernameType) {
            return {
                status: false,
                message: "Specify weather its a email or phone number aka usernameType:'phone/email'"
            };
        }

        var usernameString = ""
        if (usernameType == "email") {
            usernameString = username.trim().toLowerCase()
        } else if (usernameType == "phone" || usernameType == "wphone") {
            usernameString = String(username)
        } else {
            return {
                status: false,
                message: "Invalid Username Type e.g phone|email|wphone"
            }
        }
        const now = new Date();
        const otpDb = db.collection("OTP");
        const verifiedOTP = db.collection("verifiedOTP");

        const record = await otpDb.findOne({
            [usernameType]: [usernameString]
        });

        if (!record) {
            return {
                status: false,
                message: "OTP Invalid or Expired"
            };
        }

        if (record.expiresAt <= now.getTime()) {
            await otpDb.deleteOne({ _id: record._id });

            return {
                status: false,
                message: "OTP expired"
            };
        }

        if (record.attempts >= SECURITY.OTP_MAX_ATTEMPTS) {
            return {
                status: false,
                message: "Too many attempts"
            };
        }

        const valid = await bcrypt.compare(otp, record.otpHash);

        if (!valid) {
            await otpDb.updateOne(
                { _id: record._id, attempts: record.attempts },
                { $inc: { attempts: 1 } }
            );

            return {
                status: false,
                message: "Invalid OTP"
            };
        }

        // Consume OTP only if it is still valid and unused.
        const consumed = await otpDb.deleteOne({
            _id: record._id,
            otpHash: record.otpHash,
            expiresAt: { $gt: new Date() },
            attempts: { $lt: 5 }
        });

        if (consumed.deletedCount !== 1) {
            return {
                status: false,
                message: "OTP already used or expired"
            };
        }
        const alreadyVerified = await verifiedOTP.findOne({ usernameType: usernameString, purpose: record.purpose })
        if (alreadyVerified) {
            await verifiedOTP.updateOne(
                { _id: alreadyVerified._id },
                {
                    $set: {
                        verifiedAt: new Date(now.getTime()),
                        expiresAt: new Date(now.getTime() + SECURITY.OTP_VERIFIED_TILL)
                    }
                }
            )
        } else {
            await verifiedOTP.insertOne({
                [usernameType]: usernameString,
                verifiedAt: new Date(),
                expiresAt: new Date(now.getTime() + SECURITY.OTP_VERIFIED_TILL),
                purpose: record.purpose
            });
        }
        return {
            status: true,
            message: "OTP Verified"
        };

    } catch (error) {
        return {
            status: false,
            message: "Something went wrong"
        };
    }
}

module.exports = { verifyOTP };