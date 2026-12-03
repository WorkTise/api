
const { createNewPass } = require("../src/auth/password/createNewPass")
const { validateAndroidID } = require("../src/fun/commons");

async function newPasswordController(req, res) {
    const db = req.app.locals.db;
    if (req.body == undefined) {
        res.json({
            status: false,
            message: "Request body not defined"
        })
        return
    }

    const devID = req.body.devID

    var long = req.body.long
    var lat = req.body.lat
    if (!long || !lat) {
        long = ""
        lat = ""
    }
    if (!devID) {
        res.json({
            status: false,
            message: "Device ID not given"
        })
        return
    }

    if (!validateAndroidID(devID)) {
        res.json({
            status: false,
            message: "Invalid Device ID"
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

    const createPassword = await createNewPass(db, newPassword, email, devID, long, lat)
    res.json({
        status: createPassword.status,
        message: createPassword.message
    })
}
module.exports = { newPasswordController }