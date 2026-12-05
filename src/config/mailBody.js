
const transporter = require("./mail");

const EXPIRES_IN_STR = "10 minutes";

const OTP_TEMPLATES = {
    reset: {
        subject: "Reset Your Worktise Password",
        heading: "Password Reset Verification",
        description: "We received a request to reset your Worktise account password.",
        action: "Use the verification code below to securely reset your password.",
        warning: "If you did not request a password reset, you can safely ignore this email. Your password will remain unchanged."
    },

    update: {
        subject: "Verify Your Account Changes",
        heading: "Account Update Verification",
        description: "A request was made to update information associated with your Worktise account.",
        action: "Enter the verification code below to authorize this change.",
        warning: "If you did not initiate this request, please secure your account and contact Worktise support."
    },

    login: {
        subject: "Your Worktise Sign-In Code",
        heading: "Sign-In Verification",
        description: "Someone is attempting to sign in to your Worktise account.",
        action: "Enter the verification code below to complete your sign-in.",
        warning: "If you did not attempt to sign in, you can safely ignore this email."
    },

    registration: {
        subject: "Welcome to Worktise — Verify Your Email",
        heading: "Welcome to Worktise!",
        description: "Thank you for creating a Worktise account.",
        action: "Verify your email address using the code below to complete your registration.",
        warning: "If you did not create a Worktise account, you can safely ignore this email."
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
            from: '"Worktise" <noreply@worktise.com>',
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

Worktise Security Team
            `.trim(),

            html: `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background:#f4f6f8;font-family:Arial,Helvetica,sans-serif;color:#202124;">

<table width="100%" cellpadding="0" cellspacing="0" style="padding:35px 12px;">
<tr>
<td align="center">

<table width="100%" cellpadding="0" cellspacing="0"
style="max-width:560px;background:#ffffff;border-radius:12px;overflow:hidden;">

<tr>
<td style="background:#171717;padding:26px 32px;text-align:center;">
<h1 style="margin:0;color:#ffffff;font-size:26px;letter-spacing:1px;">
Worktise
</h1>
<p style="margin:8px 0 0;color:#c9c9c9;font-size:13px;">
From complexity to clarity
</p>
</td>
</tr>

<tr>
<td style="padding:35px 32px;">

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
Worktise will never ask you to disclose your OTP.
</p>

</td>
</tr>

<tr>
<td style="padding:22px 32px;background:#f9fafb;border-top:1px solid #eeeeee;text-align:center;">

<p style="margin:0;font-size:13px;color:#6b7280;">
Regards,<br>
<strong style="color:#333333;">Worktise Security Team</strong>
</p>

<p style="margin:15px 0 0;font-size:12px;color:#9ca3af;">
This is an automated message. Please do not reply.
</p>

<p style="margin:8px 0 0;font-size:12px;color:#9ca3af;">
&copy; ${new Date().getFullYear()} Worktise. All rights reserved.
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
