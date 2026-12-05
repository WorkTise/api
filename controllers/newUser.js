const { sendOTP } = require("../src/services/sendOTP");

async function newUserController(req, res) {
    const db = req.app.locals.db;
    if (req.body == undefined) {
        res.json({
            status: false,
            message: "Request body not defined"
        })
        return
    }
    const usernameType = req.body.usernameType
    if (!usernameType) {
        res.json({
            status: false,
            message: "OTP medium not defined"
        })
        return
    }
    if(usernameType == "google"){
        
    }
    try {
        const result = await sendOTP(req, db, usernameType, "registration");
        res.json(result);
        return
    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: false,
            message: "Internal server error"
        });
        return
    }
}

module.exports = { newUserController }