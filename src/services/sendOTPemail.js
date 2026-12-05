const crypto = require("crypto");
const bcrypt = require("bcrypt");
const { mailBody } = require("../config/mailBody");
const { SECURITY } = require("../config/vars");
async function emailOTP(req, db, purpose) {
    try {
        const username = req.body.username?.trim().toLowerCase();
        if (!username) { return { status: false, message: "Username Is required" }; }
        const users = db.collection("users");

        const userExist = await users.findOne({ email: username })
        if (userExist && purpose == "registration") {
            return { status: false, message: "Already Registered" };
        }
        const otpDb = db.collection("OTP");

        const otp = crypto.randomInt(100000, 1000000).toString();
        const otpHash = await bcrypt.hash(otp, 12);
        var otpPurpose = purpose
        const now = new Date();
        await otpDb.updateOne(
            { email: username, purpose: otpPurpose },
            {
                $set: {
                    otpHash,
                    createdAt: now,
                    expiresAt: new Date(now.getTime() + SECURITY.OTP_EXPIRE_MIN),
                    attempts: 0,
                    purpose: purpose
                }
            },
            { upsert: true }
        );

        const mailResult = await mailBody(username, otp, otpPurpose);

        if (!mailResult.status) {
            await otpDb.deleteOne({ email: username, purpose: otpPurpose });
            return {
                status: false,
                message: mailResult.message
            };
        }

        return {
            status: true,
            message: "OTP sent"
        };

    } catch (error) {
        console.error(error);

        return {
            status: false,
            message: "Something went wrong"
        };
    }
}

module.exports = { emailOTP }