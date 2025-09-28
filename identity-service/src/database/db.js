const mongoose = require('mongoose');
const logger = require('../utils/logger');

const connectToDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        logger.info("MongoDB connection established")
    } catch (err) {
        logger.error("MongoDB connection failed", err);
        process.exit(1);
    }
}

module.exports = connectToDB;