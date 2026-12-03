const { resetPassword } = require("../src/auth/password/resetPassword")

async function resetPasswordController(req, res) {
    const db = req.app.locals.db;
    if (req.body == undefined) {
        res.json({
            status: false,
            message: "Request body not defined"
        })
        return
    }
    const email = req.body.email?.trim().toLowerCase()
    if (!email) {
        res.json({
            status: false,
            message: "Email Required"
        })
        return
    }
    const newPassword = req.body.newPassword
    if (!newPassword) {
        res.json({
            status: false,
            message: "New Password Required"
        })
        return
    }

    const purpose = req.body.purpose
    if (!purpose) {
        res.json({
            status: false,
            message: "Purpose Required"
        })
        return
    }

    if (purpose == "sendOTP") {
        const sendResult = await resetPassword(req, db, newPassword, true, email)
        res.json({
            status: sendResult.status,
            message: sendResult.message
        })
        return
    } else if (purpose == "verifyOTP") {
        const resetResult = await resetPassword(req, db, newPassword, false, email)
        res.json({
            status: resetResult.status,
            message: resetResult.message
        })
        return
    } else {
        res.json({
            status: false,
            message: "Invalid Purpose"
        })
        return
    }
}

module.exports = { resetPasswordController }