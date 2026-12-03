const { DAY } = require("express-rate-limit");

const TIME = Object.freeze({
    MINUTE: 60 * 1000,
    HOUR: 60 * 60 * 1000,
    DAY: 24 * 60 * 60 * 1000,
    MONTH: 30 * 24 * 60 * 60 * 1000,
    YEAR: 365 * 24 * 60 * 60 * 1000
});

const SECURITY = Object.freeze({
    OTP_EXPIRE_MIN: 10 * TIME.MINUTE,
    VERIFIED_TILL: 30 * TIME.MINUTE,
    OTP_MAX_ATTEMPTS: 5,
    OTP_COUNT: 6,
    LOGIN_ATTEMPTS: 7,
    BLOCK_LOGIN_ATTEMPTS: 10,
    LOGGED_DURATION: 7 * TIME.DAY
});

module.exports = { TIME, SECURITY };