const bcrypt = require("bcrypt");
const { SECURITY } = require("../config/vars")


async function addInfo(req, db) {
    const fullName = req.body?.fullName?.toUpperCase()
    if (!fullName) {
        return {
            status: false,
            message: "Full Name Required"
        }
    }
    const gender = req.body.gender
    if (!gender) {
        return {
            status: false,
            message: "Gender Required"
        }
    }
    const age = req.body.age
    if (!age) {
        return {
            status: false,
            message: "Age Required"
        }
    }
    var profession = req.body.profession
    if (!profession) {
        profession = "none"
    }

    var creationAddress = req.body.addres
    if (!creationAddress) {
        creationAddress = {}
    }

    const users = db.collection("users");
    const verifiedwithOTP = db.collection("verifiedwithOTP");
    const userVerified = await users.findOne({ email });

    if (!userVerified) {
        return {
            status: false,
            message: "Re-verify Email Address"
        }
    }
    const now = new Date();
    if (verifiedwithOTP.expiresAt <= now) {
        await verifiedwithOTP.deleteOne({ _id: record._id });

        return {
            status: false,
            message: "verification Expired"
        };
    }
    try {
        const userAdded = await users.insertOne({
            email: verifiedwithOTP.email,
            createdAt: now.getTime(),
            fulName: fullName,
            gender: gender,
            age: age,
            address: creationAddress,
            profession: profession
        });
        return {
            status: true,
            message: "User Added Successfully"
        }
    } catch (error) {
        return {
            status: false,
            message: error
        }
    }

}