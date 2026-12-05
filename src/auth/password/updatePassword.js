const { validatePassword, hashPassword } = require("../../fun/commons");
const bcrypt = require("bcrypt");

async function updatePassword(req, db, newPassword, oldPass, username, usernameType) {
    try {
        var oldPassword = String(oldPass)
        const vOPassword = validatePassword(oldPassword);
        const vNPassword = validatePassword(newPassword);

        if (!vOPassword.valid) {
            return {
                status: false,
                message: "Old Password," + vOPassword.errors.join(",")
            };
        }

        if (!vNPassword.valid) {
            return {
                status: false,
                message: "New Password," + vNPassword.errors.join(",")
            };
        }

        const users = db.collection("users");

        const userInfo = await users.findOne({ [usernameType]: username });

        if (!userInfo) {
            return {
                status: false,
                message: "User not found"
            };
        }

        if (userInfo.loginMethod == "google") {
         return { status: false, message: "Cannot update password of account created with google account" };
    }

        // Verify old password
        const valid = await bcrypt.compare(
            oldPassword,
            String(userInfo.password.hash)
        );

        if (!valid) {
            return {
                status: false,
                message: "Incorrect old password"
            };
        }

        // Verify new password is not new password
        const newSame = await bcrypt.compare(
            newPassword,
            userInfo.password.hash
        );

        if (newSame) {
            return {
                status: false,
                message: "Cannot use old password"
            };
        }

        // Hash new password
        const newHashPassword = await bcrypt.hash(newPassword, 12);

        const result = await users.updateOne(
            { _id: userInfo._id },
            {
                $set: {
                    password: {
                        hash: newHashPassword,
                        updatedAt: new Date(),
                        failedAttempts: 0
                    }
                }
            }
        );

        if (result.matchedCount === 0) {
            return {
                status: false,
                message: "Password update failed"
            };
        }

        return {
            status: true,
            message: "Password updated successfully"
        };

    } catch (error) {
        console.log(error)
        return {
            status: false,
            message: "Something went wrong while updating password"
        };
    }
}

module.exports = { updatePassword }