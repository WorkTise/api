const bcrypt = require("bcrypt")
function validatePassword(password) {
    const errors = [];

    if (typeof password !== "string") {
        return { valid: false, errors: ["Password must be a string"] };
    }

    if (password.length < 8) {
        errors.push("Minimum 8 characters required");
    }

    if (password.length > 128) {
        errors.push("Maximum 128 characters allowed");
    }

    if (!/[A-Z]/.test(password)) {
        errors.push("At least one uppercase letter required");
    }

    if (!/[a-z]/.test(password)) {
        errors.push("At least one lowercase letter required");
    }

    if (!/[0-9]/.test(password)) {
        errors.push("At least one number required");
    }

    if (!/[^A-Za-z0-9]/.test(password)) {
        errors.push("At least one special character required");
    }

    return {
        valid: errors.length === 0,
        errors
    };
}
async function hashPassword(password) {
    const saltRounds = 12;
    return await bcrypt.hash(password, saltRounds);
}

function validateAndroidID(andriodId) {
    return /^[0-9a-fA-F]{16}$/.test(andriodId)
}

module.exports = { validatePassword, hashPassword, validateAndroidID }