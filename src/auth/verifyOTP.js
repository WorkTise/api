const bcrypt = require("bcrypt");
const { SECURITY } = require("../config/vars")

async function verifyOTP(req, db) {
    try {
        const email = req.body.email?.trim().toLowerCase();
        var otp = req.body.otp;
        if (!otp) {
            return {  
                status: false,
                message: "OTP Required"
            };
        }
        const now = new Date();
        if (!email) {
            return {
                status: false,
                message: "Invalid Email Entered"
            };
        }
        if (!/^\d{6}$/.test(otp)) {
            return {
                status: false,
                message: "Invalid OTP Entered"
            };
        }


        const otpDb = db.collection("OTP");
        const verifiedwithOTP = db.collection("verifiedwithOTP");

        const record = await otpDb.findOne({
            email: email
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
        const alreadyVerified = await verifiedwithOTP.findOne({ email: email, purpose: record.purpose })
        if (alreadyVerified) {
            await verifiedwithOTP.updateOne(
                { _id: alreadyVerified._id },
                {
                    $set: {
                        verifiedAt: new Date(now.getTime()),
                        expiresAt: new Date(now.getTime() + SECURITY.VERIFIED_TILL)
                    }
                }
            )
        } else {
            await verifiedwithOTP.insertOne({
                email: email,
                verifiedAt: new Date(),
                expiresAt: new Date(now.getTime() + SECURITY.VERIFIED_TILL),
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