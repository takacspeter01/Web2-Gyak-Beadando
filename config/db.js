const mongoose = require("mongoose");
const connectDB = async () => {
    const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
    if (!uri) {
        console.error("Hiányzik a MONGODB_URI (vagy MONGO_URI) környezeti változó!");
        process.exit(1);
    }    
    try {
        await mongoose.connect(uri,{family: 4});
        console.log("MongoDB is connected.");
    } catch (err) {
        console.error("MongoDB error:", err.message);
        process.exit(1);
    }
};
module.exports = connectDB;