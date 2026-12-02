const { emailOTP } = require("./emailOTP");

async function sendOTP(req, db, purpose = null, otpMedium) {
    switch (String(otpMedium)) {
        case "email":
            return emailOTP(req, db, purpose = null)
        case "mobile":
            return {
                status: false,
                message: "Canniot send Mobile OTP "
            }
        case "wmobile":
            return {
                status: false,
                message: "Canniot send WhatsApp OTP "
            }
        default:
            return {
                status: false,
                message: "Unknown OTP medium"
            }
    }
}

module.exports = { sendOTP };