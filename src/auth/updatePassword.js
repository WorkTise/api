const { validatePassword, hashPassword } = require("../fun/password");
const { verifyOTP } = require("./verifyOTP");
const bcrypt = require("bcrypt");

async function updateWithOTP(req, db, newPassword) {
    const email = req.body.email?.trim().toLowerCase();
    if (!email) {
        return {
            status: false,
            message: "Invalid Email Entered"
        };
    }
    const verifyWithOTP = await verifyOTP(req, db)
    if (!verifyWithOTP.status) {
        return {
            status: false,
            message: verifyWithOTP.message
        }
    }
    const passwordValidate = validatePassword(newPassword)
    if (!passwordValidate.valid) {
        return {
            status: false,
            message: passwordValidate.errors.join(",")
        };
    }
    const users = db.collection("users");
    const userInfo = users.findOne({ email: email })
    if (!userInfo) {
        return {
            status: false,
            message: "Some Problem at our end, User not exists,code: UNFUDB002"
        };
    }
    const cDB = db.collection("credentials");
    const userCreds = cDB.findOne({ userID: userInfo._id })
    if (!userCreds) {
        return {
            status: false,
            message: "Some Problem at our end, User not exists,code: UNFCDB001"
        };
    }
    const now = new Date()
    const passwordHash = await hashPassword(newPassword)
    const updatePassword = cDB.updateOne({ userID: userInfo.userID }, {
        passwordHash: passwordHash,
        updatedAt: now,
        failedAttempts: 0,
    })

    if (!updatePassword) {
        return {
            status: false,
            message: "Cannot Update Password"
        };
    }

    return {
        status: true,
        message: "Password Updated Successfully"
    }
}

async function updateWithPassword(req, db, newPassword) {
    const email = req.body.email?.trim().toLowerCase();
    if (!email) {
        return {
            status: false,
            message: "Invalid Email Entered"
        };
    }
    const oldPassword = req.body.oldPassword
    if (!oldPassword) {
        return {
            status: false,
            message: "Empty Old Password Given"
        }
    }
    const vOPassword = validatePassword(oldPassword)
    const vNPassword = validatePassword(newPassword)
    if (!vOPassword.valid) {
        return {
            status: false,
            message: "New Password," + vOPassword.errors.join(",")
        }
    }
    if (!vNPassword.valid) {
        return {
            status: false,
            message: "New Password," + vOPassword.errors.join(",")
        }
    }
    const users = db.collection("users");
    const userInfo = await users.findOne({
        email: email
    });

    if (!userInfo) {
        return {
            status: false,
            message: "Some Problem at our end, User not exists,code: UNFUDB001"
        };
    }
    const userID = userInfo._id
    const cDB = db.collection("credentials")
    const userCreds = await cDB.findOne({
        userID: userID
    })
    if (!userCreds) {
        return {
            status: false,
            message: "Some Problem at our end, User not exists,code: UNFCDB002"
        };
    }
    const valid = await bcrypt.compare(oldPassword, userCreds.passwordHash);
    if (!valid) {
        return {
            status: false,
            message: "Invalid Old Password"
        }
    }
    const now = new Date()
    const newHashPassword = hashPassword(newPassword)
    const updatePassword = userCreds.updateOne({ userID: userID }, {
        passwordHash: newHashPassword,
        updatedAt: now,
        failedAttempts: 0
    })

    if (!updatePassword) {
        return {
            status: false,
            message: "Cannot Update Password"
        }
    }

    return {
        status: true,
        message: "Password updated successfully"
    }

}

module.exports = { updateWithOTP, updateWithPassword }