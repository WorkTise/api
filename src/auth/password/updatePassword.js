const { validatePassword, hashPassword } = require("../../fun/password");
const bcrypt = require("bcrypt");

async function updatePassword(req, db, newPassword, oldPassword, email) {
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
    const updatePassword = await cDB.updateOne(
        {
            userID: userID
        },
        {
            $set: {
                passwordHash: newHashPassword,
                updatedAt: now,
                failedAttempts: 0
            }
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

module.exports = { updatePassword }