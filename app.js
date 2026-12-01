require("dotenv").config();

const express = require("express");
const { connectDB } = require("./src/config/database");
const { sendOTP } = require("./src/services/sendOTP");
const { verifyOTP } = require("./src/auth/verifyOTP");
const { createNewPass } = require("./src/auth/createNewPass")
const {updateWithOTP, updateWithPassword } = require("./src/auth/updatePassword")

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
app.post("/sendOTP", async (req, res) => {
    if (req.body == undefined) {
        res.json({
            status: false,
            message: "Request body not defined"
        })
        return
    }
    try {
        const result = await sendOTP(req, db);
        res.json(result);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: false,
            message: "Internal server error"
        });
    }
});



app.post("/verifyOTP", async (req, res) => {
    if (req.body == undefined) {
        res.json({
            status: false,
            message: "Request body not defined"
        })
        return
    }
    try {
        const result = await verifyOTP(req, db);
        res.json(result);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: false,
            message: "Internal server error"
        });
    }
});


app.post("/managePassword", async (req, res) => {
    if (req.body == undefined) {
        res.json({
            status: false,
            message: "Request body not defined"
        })
        return
    }
    const email = req.body.email?.trim().toLowerCase()
    if (!email) {
        res.json({
            status: false,
            message: "Email Required"
        })
    }
    const newPassword = req.body.newPassword
    if (!newPassword) {
        res.json({
            status: false,
            message: "New Password Required"
        })
    }

    const purpose = req.body.purpose
    if (!purpose) {
        res.json({
            status: false,
            message: "Purpose Required"
        })
    }

    if (purpose == "registration") {
        const passResult = await createNewPass(db, newPassword, email)
        res.json({
            status: passResult.status,
            message: passResult.message
        })
    } else if (purpose = "updateWithOTP") {
        res.json(updateWithOTP(req, db, newPassword))
    } else if (purpose = "updateWithPassword") {
        res.json(updateWithPassword(req, db, newPassword))
    } else {
        res.json({
            status: false,
            message: "Invalid Purpose"
        })
    }
})
// Start server
async function startServer() {
    try {
        db = await connectDB();

        app.listen(process.env.PORT || 3000, "127.0.0.1", () => {
            console.log("Express server running");
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
}

startServer();
