const logger = require("../utils/logger");
const { validateRegistration, validateLogin } = require("../utils/validation");
const User = require("../models/User");
const RefreshToken = require("../models/RefreshToken");
const generateToken = require("../utils/geneateToken");

// User registration
const userRegister = async (req, res) => {
  logger.info("Registration endpoint hit...");
  try {
    // validate the user details
    const { error } = validateRegistration(req.body);
    if (error) {
      logger.warn("Validation error", error.details[0].message);
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    const { username, email, password, phone, role } = req.body;

    // check either user is already exists or not
    const existingUser = await User.findOne({
      $or: [{ email }, { phone }, { username }],
    });
    if (existingUser) {
      logger.warn("User with these details already exists");
      return res.status(400).json({
        success: false,
        message: "User with these details already exists",
      });
    }

    // create and save the new user
    const user = new User({
      username,
      password,
      email,
      phone,
      role,
    });

    await user.save();

    logger.info("User saved successfully", { userId: user._id.toString() });

    // Generate tokens (JWT)
    const { accessToken, refreshToken } = await generateToken(user);

    res.status(200).json({
      success: true,
      message: "User register successfully",
      userId: user._id,
      accessToken,
      refreshToken,
      user,
    });
  } catch (err) {
    logger.error(`Registration error occurred: ${err.message}`, {
      stack: err.stack,
    });
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Login user
const userLogin = async (req, res) => {
  logger.info("Login endpoint hits...");
  try {
    const { error } = validateLogin(req.body);
    if (error) {
      logger.warn("Login error", error.details[0].message);
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      logger.warn("Invalid user");
      return res.status(404).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // check user password valid or not
    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      logger.warn("Invalid password");
      return res.status(404).json({
        success: false,
        message: "Invalid password",
      });
    }

    const { accessToken, refreshToken } = await generateToken(user);

    res.json({
      accessToken,
      refreshToken,
      userId: user._id,
    });
  } catch (err) {
    logger.error(`Login error occurred: ${err.message}`, { stack: err.stack });
    res.status(500).json({
      success: false,
      message: "Error occured while login the user",
    });
  }
};

// Get all the registered users
const users = async (req, res) => {
  logger.info("All users detail endpoint hits...");
  try {
    const allSavedUsers = await User.find({}).select("-password");

    if (!allSavedUsers.length) {
      logger.warn("No users found in the database");
      return res.status(404).json({
        success: false,
        message: "No users found in the database",
      });
    }

    logger.info("Users fetched successfully", { count: allSavedUsers.length });

    res.status(200).json({
      success: true,
      message: "List of all users fetched successfully",
      allSavedUsers,
    });
  } catch (err) {
    logger.error(`All users fetching error occurred: ${err.message}`, {
      stack: err.stack,
    });
    res.status(500).json({
      success: false,
      message: "All users fetching error occurred",
    });
  }
};

// Logout the user
const userLogout = async (req, res) => {
  logger.info("Logout endpoint hits...");
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      logger.warn("Refresh token is missing");
      return res.status(400).json({
        success: false,
        message: "Refresh token is missing",
      });
    }

    await RefreshToken.deleteOne({ token: refreshToken });

    logger.info("Refresh token is deleted for logout");

    res.status(200).json({
      success: true,
      message: "User logout successfully",
    });
  } catch (err) {
    logger.error(`Error occured while logout the user: ${err.message}`, {
      stack: err.stack,
    });
    res.status(500).json({
      success: false,
      message: "Error occured while logout the user",
    });
  }
};

// Delete any user (Admin only)
const deleteUserByAdmin = async (req, res) => {
  logger.info("Delete user endpoint hits...");
  try {

//---------------Deleting user by admin using refresh token----------------------

    // const {refreshToken} = req.body;
    // if(!refreshToken){
    //   logger.warn("Refresh token is missing");
    //   return res.status(400).json({
    //     success : false,
    //     message : "Refresh token is missing"
    //   })
    // }

    // const storedToken = await RefreshToken.findOne({token : refreshToken});
    // if(!storedToken){
    //   logger.warn("Refresh token not found in database");
    //   return res.status(400).json({
    //     success : false,
    //     message : "Refresh token not found in the database"
    //   })
    // }

    // // In refreshToken schema we have saved the user which is the refrence to user User
    // // it is only _id, thats why we get .user as a id
    // // in case i want whole user detail then user .populate("user") at the last of storedToken line.
    // const userID = storedToken.user;

    // await User.deleteOne({_id : userID});
    // await RefreshToken.deleteMany({ user: userID }); // here both point towards the user id

    // logger.info(`User with ID ${userID} deleted using refresh token`);

    // res.status(200).json({
    //   success: true,
    //   message: "User deleted successfully"
    // });

//-----------------------------------------------------------------

     const userId = req.params.id; 

     const user = await User.findById(userId); 
     if(!user){
      logger.warn("User not found");
      return res.status(400).json({
        success : false,
        message : "User not found"
      })
     }

     await User.deleteOne({ _id: userId });
     await RefreshToken.deleteMany({user : userId});

    logger.info(`User with ID ${userId} deleted by admin`);

    res.status(200).json({
      success: true,
      message: "User deleted successfully"
    });

  } catch (err) {
    logger.error(`Error occured while deleting the user: ${err.message}`, {
      stack: err.stack,
    });
    res.status(500).json({
      success: false,
      message: "Error occured while deleting the user",
    });
  }
};

// Delete account by user
const deleteUserAccount = async(req, res) => {
  logger.info("User account endpoint hits...");
  try {
    
    const userId = req.user.userId;

    const user = await User.findById(userId);
    if(!user){
      logger.warn("User not found on this userID");
      return res.status(400).json({
        success : false,
        message : "User not found on this userID"
      })
    }

    await User.deleteOne({_id : userId});
    await RefreshToken.deleteMany({user : userId});

    res.status(200).json({
      success: true, 
      message: "Your account has been deleted" 
    });

  } catch (err) {
    logger.error(`Error occured while deleting the user: ${err.message}`, {
      stack: err.stack,
    });
    res.status(500).json({
      success: false,
      message: "Error occured while deleting the user",
    });
  }
}

// Update the user details
const updateUser = async (req, res) => {
  logger.info("User update endpoint hits...");
  try {

    const userId =  req.user.userId;

    const {username, email, password} = req.body;

    const user = await User.findById(userId);
    if(!user){
      logger.warn("User not found on this id");
      return res.status(400).json({
        success : false,
        message : "User not found on this id"
      })
    }

    if(username) user.username = username; 
    if(email) user.email = email; 
    if(password){
      user.password =  await argon2.hash(password);
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        username: user.username,
        email: user.email,
        createdAt: user.createdAt,
      },
    });

  } catch (err) {
     logger.error(`Error occured while deleting the user: ${err.message}`, {
      stack: err.stack,
    });
    res.status(500).json({
      success: false,
      message: "Error occured while deleting the user",
    });
  }
}

module.exports = { userRegister, userLogin, users, userLogout, deleteUserByAdmin, deleteUserAccount, updateUser };