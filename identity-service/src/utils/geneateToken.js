const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const RefreshToken = require('../models/RefreshToken');

const generateToken = async (user) => {
    // Generate access token
    const accessToken = jwt.sign({
        userId : user._id,
        username : user.username,
        email : user.email,
        role : user.role,
    }, process.env.JWT_SECRET, {expiresIn : '60m'});


    // Generate refresh token using crypto
    const refreshToken =  crypto.randomBytes(40).toString('hex');
    const expiredAt = new Date();
    expiredAt.setDate(expiredAt.getDate() + 7); // expire in 7 days

    await RefreshToken.create({
        token : refreshToken,
        user : user._id,
        expiredAt
    })

    return {accessToken, refreshToken};
}

module.exports = generateToken;