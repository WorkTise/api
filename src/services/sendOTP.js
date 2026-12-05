const { emailOTP } = require("./sendOTPemail");

async function sendOTP(req, db, otpMedium, purpose) {
    switch (String(otpMedium)) {
        case "email":
            return emailOTP(req, db, purpose)
        case "phone":
            return {
                status: false,
                message: "Cannot send Mobile OTP "
            }
        case "wphone":
            return {
                status: false,
                message: "Canniot send WhatsApp OTP "
            }
        default:
            return {
                status: false,
                message: "Unknown username type e.g. email|phone|wphone"
            }
    }
}

module.exports = { sendOTP };