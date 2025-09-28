const mongoose = require('mongoose');
const argon2 = require('argon2');
const { types, required } = require('joi');

const userSchema = new mongoose.Schema({
    username : {
        type : String,
        required : true,
        unique : true
    },
    email : {
        type : String,
        required : true,
        unique : true,
        lowercase : true,
        trim : true
    },
    password : {
        type : String,
        required : true,
    },
    phone : {
        type : String,
        required : true,
        unique : true
    },
    role : {
        type : String,
        enum: ['user', 'admin', 'seller'],
        default: 'user',
    },
       createdAt : {
        type : Date,
        default : Date.now,
    }
}, {timestamps : true});

// while registering the user the very first mongoose treats all fields like modified
// so if password field is modified then hash the password
userSchema.pre('save', async function (next) {
    if (this.isModified('password')) {
        try {
            this.password = await argon2.hash(this.password);
            next();
        } catch (err) {
            return next(err);
        }
    } else {
        next();
    }
});


// the candidatePassword, we get it from user while login using form 
userSchema.methods.comparePassword = async function(candidatePassword){
    try {
        return await argon2.verify(this.password, candidatePassword)
    } catch (error) {
        throw error;
    }
}

userSchema.index({
    username : "text"
});

const User = mongoose.model('User', userSchema);
module.exports = User;