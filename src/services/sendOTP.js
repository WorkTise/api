const crypto = require("crypto");
const bcrypt = require("bcrypt");
const { sendOTPMail } = require("../auth/sendOTP");
const { SECURITY } = require("../config/vars");
const { emailOTP } = require("./emailOTP");

async function sendOTP(req, db, purpose = null, otpMedium) {
    if (otpMedium == "email") {
        return emailOTP(req, db, purpose = null)
    } else if (otpMedium == "mobile") {
        return {
            status: false,
            message: "Canniot send Mobile OTP "
        }
    } else if (otpMedium == "wmobile") {
        return {
            status: false,
            message: "Canniot send WhatsApp OTP "
        }
    } else {
        return {
            status: false,
            message: "Unknown OTP medium"
        }
    }
}

module.exports = { sendOTP };