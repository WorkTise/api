
const transporter = require("./mail");

const EXPIRES_IN_STR = "10 minutes";

const OTP_TEMPLATES = {
    reset: {
        subject: "Reset Your WorkTise Password",
        heading: "Password Reset Verification",
        description: "We received a request to reset your WorkTise account password.",
        action: "Use the verification code below to securely reset your password.",
        warning: "If you did not request a password reset, you can safely ignore this email. Your password will remain unchanged."
    },

    update: {
        subject: "Verify Your Account Changes",
        heading: "Account Update Verification",
        description: "A request was made to update information associated with your WorkTise account.",
        action: "Enter the verification code below to authorize this change.",
        warning: "If you did not initiate this request, please secure your account and contact WorkTise support."
    },

    login: {
        subject: "Your WorkTise Sign-In Code",
        heading: "Sign-In Verification",
        description: "Someone is attempting to sign in to your WorkTise account.",
        action: "Enter the verification code below to complete your sign-in.",
        warning: "If you did not attempt to sign in, you can safely ignore this email."
    },

    registration: {
        subject: "Welcome to WorkTise — Verify Your Email",
        heading: "Welcome to WorkTise!",
        description: "Thank you for creating a WorkTise account.",
        action: "Verify your email address using the code below to complete your registration.",
        warning: "If you did not create a WorkTise account, you can safely ignore this email."
    }
};

async function mailBody(email, otp, otpPurpose) {
    try {
        const template = OTP_TEMPLATES[otpPurpose];

        if (!template) {
            return {
                status: false,
                message: "Invalid OTP purpose"
            };
        }

        await transporter.sendMail({
            from: '"WorkTise" <noreply@worktise.com>',
            to: email,
            subject: template.subject,

            text: `
${template.heading}

${template.description}

${template.action}

Verification Code: ${otp}

This code expires in ${EXPIRES_IN_STR}.

${template.warning}

Please never share your verification code with anyone.

WorkTise Security Team
            `.trim(),

            html: `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background:#f4f6f8;font-family:Arial,Helvetica,sans-serif;color:#202124;border-radius:12px">

<table width="100%" cellpadding="0" cellspacing="0">
<tr>
<td align="center">

<table width="100%" cellpadding="0" cellspacing="0"
style="max-width:560px;background:#f4f6f8;border-radius:12px;overflow:hidden;">

<tr>
<td style="background:#171717;padding:16px 32px;text-align:center;">
<h1 style="margin:0;color:#ffffff;font-size:26px;letter-spacing:1px;">
WorkTise
</h1>
<p style="margin:8px 0 0;color:#c9c9c9;font-size:13px;">
A Better Way to Work
</p>
</td>
</tr>

<tr>
<td style="padding:25px;">

<h2 style="margin:0 0 18px;font-size:22px;color:#202124;">
${template.heading}
</h2>

<p style="font-size:15px;line-height:1.7;color:#5f6368;">
Hello,
</p>

<p style="font-size:15px;line-height:1.7;color:#5f6368;">
${template.description}
</p>

<p style="font-size:15px;line-height:1.7;color:#5f6368;">
${template.action}
</p>

<div style="margin:28px 0;padding:25px 15px;background:#f4f6f8;border:1px solid #e5e7eb;border-radius:8px;text-align:center;">

<p style="margin:0 0 12px;font-size:12px;color:#6b7280;text-transform:uppercase;letter-spacing:1.5px;">
Your Verification Code
</p>

<div style="font-size:34px;font-weight:bold;letter-spacing:8px;color:#171717;">
${otp}
</div>

<p style="margin:15px 0 0;font-size:13px;color:#6b7280;">
Expires in ${EXPIRES_IN_STR}
</p>

</div>

<p style="font-size:14px;line-height:1.7;color:#5f6368;">
${template.warning}
</p>

<p style="font-size:13px;line-height:1.7;color:#8a8a8a;">
For your security, never share this verification code with anyone.
WorkTise will never ask you to disclose your OTP.
</p>

</td>
</tr>

<tr>
<td style="padding:22px 32px;background:#f9fafb;border-top:1px solid #eeeeee;text-align:center;">

<p style="margin-bottom:10;font-size:13px;color:#6b7280;">
Regards,<br>
<strong style="color:#333333;">WorkTise Security Team</strong>
</p>

<p style="margin:15px 0 0;font-size:12px;color:#9ca3af;">
This is an automated message. Please do not reply.
</p>

<p style="margin:8px 0 0;font-size:12px;color:#9ca3af;">
&copy; ${new Date().getFullYear()} WorkTise. All rights reserved.
</p>

</td>
</tr>

</table>

</td>
</tr>
</table>

</body>
</html>
            `
        });

        return {
            status: true,
            message: "Email sent"
        };

    } catch (error) {
        console.error("Email error:", error);

        return {
            status: false,
            message: "Failed to send verification email"
        };
    }
}

module.exports = { mailBody };
