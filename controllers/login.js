const { newLogin } = require("../src/auth/newLogin");

async function loginController(req, res) {
    const db = req.app.locals.db;
    if (req.body == undefined) {
        res.json({
            status: false,
            message: "Request body not defined"
        })
        return
    }

    const nLogin = await newLogin(req, db)
    res.json({
        status: String(nLogin.status),
        message: String(nLogin.message)
    })
}

module.exports = { loginController }