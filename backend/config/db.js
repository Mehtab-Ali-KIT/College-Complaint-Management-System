const dns = require("dns");
const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        const mongoUri = process.env.MONGO_URI;
        if (!mongoUri) {
            throw new Error("MONGO_URI is not defined in environment variables");
        }

        // Use public DNS resolvers so mongodb+srv SRV lookups succeed on networks whose local DNS refuses SRV queries.
        if (mongoUri.startsWith("mongodb+srv://")) {
            dns.setServers(["8.8.8.8", "8.8.4.4"]);
        }

        const conn = await mongoose.connect(mongoUri);
        console.log(`MongoDB connected successfully: ${conn.connection.host}/${conn.connection.name}`);
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }
};

module.exports = connectDB;