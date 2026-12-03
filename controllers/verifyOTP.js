const { verifyOTP } = require("../src/auth/verifyOTP");

async function verifyOTPController(req, res) {
    const db = req.app.locals.db;
    if (req.body == undefined) {
        res.json({
            status: false,
            message: "Request body not defined"
        })
        return
    }
    try {
        const result = await verifyOTP(req, db);
        res.json(result);
        return

    } catch (error) {
        res.status(500).json({
            status: false,
            message: "Internal server error"
        });
        return
    }
}

module.exports = { verifyOTPController }