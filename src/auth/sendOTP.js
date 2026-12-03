const transporter = require("../config/mail");

const EXPIRES_IN_STR = "10 minutes"

async function sendOTPMail(email, otp) {
    try {
        await transporter.sendMail({
            from: '"Worktise" <noreply@worktise.com>',
            to: email,
            subject: "Your Worktise verification code",
            text: `Your OTP is ${otp}. It expires in 10 minutes.`,
            html: `
                <h2>Worktise OTP Verification</h2>
                <p>Your verification code is:</p>
                <h1>${otp}</h1>
                <p>This code expires in ${EXPIRES_IN_STR}.</p>
                <p>Please do not share it with anyone.</p>
                <p>If you haven't generated this OTP report this to worktise</p>
            `
        });

        return { status: true, message: "Email Dent" };

    } catch (error) {
        console.error("Email error:", error);
        return { status: false, message: error };
    }
}

module.exports = { sendOTPMail };