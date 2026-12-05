require("dotenv").config();

const express = require("express");
const { connectDB } = require("./src/config/database");
const { updatePasswordController } = require("./controllers/updatePassword");
const { newUserController } = require("./controllers/newUser");
const { newPasswordController } = require("./controllers/newPassword");
const { resetPasswordController } = require("./controllers/resetPassword");
const { loginController } = require("./controllers/login");
const { verifyOTPController } = require("./controllers/verifyOTP");
const { verifyLoginController } = require("./controllers/verifyLogin");
const { continueWithGoogle } = require("./controllers/continueWithGoogle")

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB database instance
let db;

// Test MongoDB connection
app.post("/test", async (req, res) => {
    try {
        const result = await db.command({ ping: 1 });
        res.json({
            success: true,
            mongodb: result
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Create user
app.post("/newUser", newUserController)
app.post("/verifyOTP", verifyOTPController)
app.post("/createNewPassword", newPasswordController)
app.post("/resetPassword", resetPasswordController)
app.post("/login", loginController)
app.post("/loginWithOTP", verifyLoginController)
app.post("/continueWithGoogle", continueWithGoogle)

// Need a Valid Session ID
app.post("/updatePassword", updatePasswordController)
// Start server
async function startServer() {
    try {
        db = await connectDB();
        app.locals.db = db;

        app.listen(process.env.PORT || 3000, "127.0.0.1", () => {
            console.log("Express server running");
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
}

startServer();
