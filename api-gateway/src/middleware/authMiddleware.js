const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');

const validateToken = async(req, res, next) => {
    const authHeader = req.headers["authorization"];
    const token =  authHeader && authHeader.split(" ")[1];

    if(!token){
        logger.warn("Access attemp without valid token");
        return res.status(400).json({
            success : false,
            message : "Access attemp without valid token"
        })
    }

  try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(403).json({
        success: false,
        message: 'Invalid or expired token',
    })
}
}

module.exports =  validateToken;