const express = require('express');
const router = express.Router();
const { 
    getUserProfile, 
    updateUserProfile, 
    getAllStudents, 
    getUserById 
} = require('../controllers/userController');
const { protect } = require('../middlewares/authMiddleware');

// Get all students 
router.get('/', protect, getAllStudents);

// My Profile 
router.route('/profile')
    .get(protect, getUserProfile)
    .put(protect, updateUserProfile);

// Get another user's profile
router.get('/:id', protect, getUserById);

module.exports = router;