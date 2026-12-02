async function verifyLogin(req, db) {
    const vMethod = req.body.vMethod
    if (!vMethod) {
        return { status: false, message: "Verification method not given" }
    }
    if (vMethod == "seesionID") {

    } else if (vMethod == "otp") {

    } else {
        return { status: false, message: "Verification method not known" }
    }
}



module.exports = { verifyLogin }