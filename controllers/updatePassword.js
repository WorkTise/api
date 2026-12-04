const { updatePassword } = require("../src/auth/password/updatePassword");
const { validateSessionId, validateObjectId } = require("../src/fun/commons");

async function updatePasswordController(req, res) {
    const db = req.app.locals.db;
    if (req.body == undefined) {
        res.json({
            status: false,
            message: "Request body not defined"
        })
        return
    }
    const sessionID = req.body.sessionID
    if (!sessionID) {
        res.json({
            status: false,
            message: "SessionID Required"
        })
        return
    }

    if (!validateSessionId(sessionID)) {
        res.json({
            status: false,
            message: "Invalid SessionID"
        })
        return
    }

    const userID = req.body.userID
    if (!userID) {
        res.json({
            status: false,
            message: "UserID Required"
        })
        return
    }

    if (!validateObjectId(userID)) {
        res.json({
            status: false,
            message: "Invalid UserID"
        })
        return
    }
    const usernameType = req.body.usernameType
    if (!usernameType) {
        res.json({
            status: false,
            message: "Username Type Required"
        })
        return
    }
    var username = req.body.username
    if (!username) {
        res.json({
            status: false,
            message: "Username Required e.g email address or phone"
        })
        return
    }

    if (usernameType == "email") {
        username = username.trim().toLowerCase()
    }

    const newPassword = req.body.newPassword
    if (!newPassword) {
        res.json({
            status: false,
            message: "New Password Required"
        })
        return
    }

    const oldPassword = req.body.oldPassword
    if (!oldPassword) {
        res.json({
            status: false,
            message: "Old Password Required"
        })
        return
    }
    const result = await updatePassword(req, db, newPassword, oldPassword, username, usernameType)
    res.json({
        status: result.status,
        message: result.message
    })
    return
}

module.exports = {
    updatePasswordController
}