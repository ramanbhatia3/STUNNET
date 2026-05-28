const express = require('express');
const router = express.Router();
const { 
    getUserProfile, 
    updateUserProfile, 
    getAllStudents, 
    searchUsers,
    getUserById,
    toggleFollowUser
} = require('../controllers/userController');
const { protect } = require('../middlewares/authMiddleware');

// Get all students 
router.get('/', protect, getAllStudents);

// Search Route (MUST be placed before /:id route so express doesn't confuse "search" for an ID)
router.get('/search', protect, searchUsers);

// My Profile 
router.route('/profile')
    .get(protect, getUserProfile)
    .put(protect, updateUserProfile);

// Get another user's public profile
router.get('/:id', protect, getUserById);

// Follow / Unfollow Route
router.put('/:id/follow', protect, toggleFollowUser);

module.exports = router;