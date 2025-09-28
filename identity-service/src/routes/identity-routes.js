const express = require('express');
const { userRegister, userLogin, users, userLogout, deleteUserByAdmin, deleteUserAccount, updateUser } = require('../controllers/identity-controller');
const isAdmin = require('../middleware/isAdmin');
const { authenticateRequest } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', userRegister);
router.post('/login',  userLogin);
router.get('/users', authenticateRequest, isAdmin, users);
router.post('/logout', userLogout);
// router.post('/delete', authenticateRequest, isAdmin, deleteUserByAdmin); // routes using refreshtoken
router.post('/users/:id', authenticateRequest, isAdmin, deleteUserByAdmin);
router.delete('/me', authenticateRequest, deleteUserAccount);
router.put('/me', authenticateRequest, updateUser);

module.exports = router;