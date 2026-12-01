const crypto = require("crypto");
const bcrypt = require("bcrypt");
const { sendOTPMail } = require("../auth/sendOTP");
const { SECURITY } = require("../config/vars");

async function sendOTP(req, db, purpose=null) {
    try {
        const reqEmail = req.body.email?.trim().toLowerCase();
        if (!reqEmail) { return { status: false, message: "Email Is required" }; }
        var otpPurpose = purpose
        if(otpPurpose ==  null){
            otpPurpose = req.body.otpPurpose
        }
        if (!otpPurpose) { return { status: false, message: "Purpose Is required" }; }

        const users = db.collection("users");

        const userExist = await users.findOne({ email: reqEmail })
        console.log(userExist)
        console.log(otpPurpose)
        if (userExist && otpPurpose == "registration") {
            return { status: false, message: "Already Registered" };
        }
        const otpDb = db.collection("OTP");

        const otp = crypto.randomInt(100000, 1000000).toString();
        const otpHash = await bcrypt.hash(otp, 12);

        const now = new Date();
        console.log(new Date(now.getTime() + SECURITY.OTP_EXPIRE_MIN))
        await otpDb.updateOne(
            { email: reqEmail, purpose: otpPurpose },
            {
                $set: {
                    otpHash,
                    createdAt: now,
                    expiresAt: new Date(now.getTime() + SECURITY.OTP_EXPIRE_MIN),
                    attempts: 0,
                    purpose: otpPurpose
                }
            },
            { upsert: true }
        );

        const mailResult = await sendOTPMail(reqEmail, otp);

        if (!mailResult.status) {
            await otpDb.deleteOne({ reqEmail, purpose: "registration" });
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

module.exports = { sendOTP };