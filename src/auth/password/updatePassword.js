const { validatePassword, hashPassword } = require("../../fun/password");
const bcrypt = require("bcrypt");

async function updatePassword(req, db, newPassword, oldPass, email) {
    try {
        var oldPassword = String(oldPass)
        const vOPassword = validatePassword(oldPassword);
        const vNPassword = validatePassword(newPassword);

        if (!vOPassword.valid) {
            return {
                status: false,
                message: "Old Password: " + vOPassword.errors.join(", ")
            };
        }

        if (!vNPassword.valid) {
            return {
                status: false,
                message: "New Password: " + vNPassword.errors.join(", ")
            };
        }

        const users = db.collection("users");

        const userInfo = await users.findOne({ email });

        if (!userInfo) {
            return {
                status: false,
                message: "User not found"
            };
        }

        const userID = userInfo._id;
        const cDB = db.collection("credentials");

        const userCreds = await cDB.findOne({ userID });

        if (!userCreds) {
            return {
                status: false,
                message: "Credentials not found"
            };
        }

        // Verify old password
        const valid = await bcrypt.compare(
            oldPassword,
            String(userCreds.passwordHash)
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
            userCreds.passwordHash
        );

        if (newSame) {
            return {
                status: false,
                message: "Cannot use old password"
            };
        }

        // Hash new password
        const newHashPassword = await bcrypt.hash(newPassword, 12);

        const result = await cDB.updateOne(
            { userID },
            {
                $set: {
                    passwordHash: newHashPassword,
                    updatedAt: new Date(),
                    failedAttempts: 0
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
        console.error("Password update error:", error);

        return {
            status: false,
            message: "Something went wrong while updating password"
        };
    }
}

module.exports = { updatePassword }