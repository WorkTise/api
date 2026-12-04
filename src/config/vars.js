const { DAY, MINUTE } = require("express-rate-limit");

const TIME = Object.freeze({
    MINUTE: 60 * 1000,
    HOUR: 60 * this.MINUTE,
    DAY: 24 * this.HOUR,
    MONTH: 30 * this.DAY,
    YEAR: 12 * this.MONTH
});

const SECURITY = Object.freeze({
    OTP_EXPIRE_MIN: 10 * TIME.MINUTE,
    OTP_VERIFIED_TILL: 10 * TIME.MINUTE,
    OTP_MAX_ATTEMPTS: 5,
    OTP_COUNT: 6,
    LOGIN_ATTEMPTS: 7,
    BLOCK_LOGIN_ATTEMPTS: 10,
    LOGGED_DURATION: 7 * TIME.DAY
});

module.exports = { TIME, SECURITY };