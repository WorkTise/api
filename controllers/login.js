const { newLogin } = require("../src/auth/newLogin");
const { verifyLogin } = require("../src/auth/verifyLogin");
async function loginController(req, res) {
    if (req.body == undefined) {
        res.json({
            status: false,
            message: "Request body not defined"
        })
        return
    }

    const purpose = req.body.purpose
    if (!purpose) {
        res.json({
            status: false,
            message: "Purpose Needed"
        })
    }
    switch (purpose) {
        case "newLogin":
            const nLogin = await newLogin(req, db)
            res.json({
                status: String(nLogin.status),
                message: String(nLogin.message)
            })
            break;
        case "verifyLogin":
            const vLogin = await verifyLogin(req, db)
            res.json({
                status: String(vLogin.status),
                message: String(vLogin.message)
            })
            break;
        default:
            res.json({
                status: false,
                message: "Unknown Purpose"
            })
            break;
    }
}

module.exports = { loginController }