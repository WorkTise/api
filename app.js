require("dotenv").config();

const express = require("express");
const { connectDB } = require("./src/config/database");
const { sendOTP } = require("./src/services/sendOTP");
const { verifyOTP } = require("./src/auth/verifyOTP");
const { createNewPass } = require("./src/auth/password/createNewPass")
const { resetPassword } = require("./src/auth/password/resetPassword")
const { updatePassword } = require("./src/auth/password/updatePassword");
const { newLogin } = require("./src/auth/newLogin");
const { verifyLogin } = require("./src/auth/verifyLogin");
const { validateAndroidID, validateSessionId } = require("./src/fun/commons");
const { updatePasswordController } = require("./controllers/updatePassword");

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
app.post("/newUser", async (req, res) => {
    if (req.body == undefined) {
        res.json({
            status: false,
            message: "Request body not defined"
        })
        return
    }
    const otpMedium = req.body.medium
    if (!otpMedium) {
        res.json({
            status: false,
            message: "OTP medium not defined"
        })
        return
    }
    try {
        const result = await sendOTP(req, db, otpMedium, "registration");
        res.json(result);
        return
    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: false,
            message: "Internal server error"
        });
        return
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
        return

    } catch (error) {
        res.status(500).json({
            status: false,
            message: "Internal server error"
        });
        return
    }
});
app.post("/createNewPassword", async (req, res) => {
    if (req.body == undefined) {
        res.json({
            status: false,
            message: "Request body not defined"
        })
        return
    }

    const devID = req.body.devID

    var long = req.body.long
    var lat = req.body.lat
    if (!long || !lat) {
        long = ""
        lat = ""
    }
    if (!devID) {
        res.json({
            status: false,
            message: "Device ID not given"
        })
        return
    }

    if (!validateAndroidID(devID)) {
        res.json({
            status: false,
            message: "Invalid Device ID"
        })
        return
    }
    const email = req.body.email?.trim().toLowerCase()
    if (!email) {
        res.json({
            status: false,
            message: "Email Required"
        })
        return
    }
    const newPassword = req.body.newPassword
    if (!newPassword) {
        res.json({
            status: false,
            message: "New Password Required"
        })
        return
    }

    const createPassword = await createNewPass(db, newPassword, email, devID, long, lat)
    res.json({
        status: createPassword.status,
        message: createPassword.message
    })
})
app.post("/resetPassword", async (req, res) => {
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
        return
    }
    const newPassword = req.body.newPassword
    if (!newPassword) {
        res.json({
            status: false,
            message: "New Password Required"
        })
        return
    }

    const purpose = req.body.purpose
    if (!purpose) {
        res.json({
            status: false,
            message: "Purpose Required"
        })
        return
    }

    if (purpose == "sendOTP") {
        const sendResult = await resetPassword(req, db, newPassword, true, email)
        res.json({
            status: sendResult.status,
            message: sendResult.message
        })
        return
    } else if (purpose == "verifyOTP") {
        const resetResult = await resetPassword(req, db, newPassword, false, email)
        res.json({
            status: resetResult.status,
            message: resetResult.message
        })
        return
    } else {
        res.json({
            status: false,
            message: "Invalid Purpose"
        })
        return
    }
})



app.post("/login", async (req, res) => {
    if (req.body == undefined) {
        res.json({
            status: false,
            message: "Request body not defined"
        })
        return
    }

    const purpose = req.body.purpose
    if (!purpose) {
        res.json({
            status: false,
            message: "Purpose Needed"
        })
    }
    switch (purpose) {
        case "newLogin":
            const nLogin = await newLogin(req, db)
            res.json({
                status: String(nLogin.status),
                message: String(nLogin.message)
            })
            break;
        case "verifyLogin":
            const vLogin = await verifyLogin(req, db)
            res.json({
                status: String(vLogin.status),
                message: String(vLogin.message)
            })
            break;
        default:
            res.json({
                status: false,
                message: "Unknown Purpose"
            })
            break;
    }
})

// Need a Valid Session ID
// app.post("/updatePassword", async (req, res) => {
//     if (req.body == undefined) {
//         res.json({
//             status: false,
//             message: "Request body not defined"
//         })
//         return
//     }
//     const sessionID = req.body.sessionID
//     if (!sessionID) {
//         res.json({
//             status: false,
//             message: "SessionID Required"
//         })
//         return
//     }

//     if (!validateSessionId(sessionID)) {
//         res.json({
//             status: false,
//             message: "Invalid SessionID"
//         })
//         return
//     }

//     const userID = req.body.userID
//     if (!userID) {
//         res.json({
//             status: false,
//             message: "UserID Required"
//         })
//         return
//     }
//     if (!validateObjectId(userID)) {
//         res.json({
//             status: false,
//             message: "Invalid UserID"
//         })
//         return
//     }
//     const email = req.body.email?.trim().toLowerCase()
//     if (!email) {
//         res.json({
//             status: false,
//             message: "Email Required"
//         })
//         return
//     }
//     const newPassword = req.body.newPassword
//     if (!newPassword) {
//         res.json({
//             status: false,
//             message: "New Password Required"
//         })
//         return
//     }

//     const oldPassword = req.body.oldPassword
//     if (!oldPassword) {
//         res.json({
//             status: false,
//             message: "Old Password Required"
//         })
//         return
//     }
//     const result = await updatePassword(req, db, newPassword, oldPassword, email)
//     res.json({
//         status: result.status,
//         message: result.message
//     })
//     return
// })
app.post("/updatePassword", updatePasswordController)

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
