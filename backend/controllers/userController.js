const User = require('../models/User');
const Post = require('../models/Post');

// @desc    Get current logged in user's profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        
        if (user) {
            // Fetch all posts made by this user
            const userPosts = await Post.find({ author: user._id }).sort({ createdAt: -1 });
            
            res.json({
                ...user._doc,
                posts: userPosts
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update user profile (Tech Stack, Projects, etc.)
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (user) {
            // Update
            user.name = req.body.name || user.name;
            user.course = req.body.course || user.course;
            user.branch = req.body.branch || user.branch;
            
            // replace 
            if (req.body.techStack) user.techStack = req.body.techStack;
            if (req.body.projects) user.projects = req.body.projects;
            if (req.body.profilePicture) user.profilePicture = req.body.profilePicture;

            const updatedUser = await user.save();

            res.json({
                _id: updatedUser._id,
                rollNo: updatedUser.rollNo,
                name: updatedUser.name,
                course: updatedUser.course,
                branch: updatedUser.branch,
                techStack: updatedUser.techStack,
                projects: updatedUser.projects,
                profilePicture: updatedUser.profilePicture
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all students (For the campus directory/network)
// @route   GET /api/users
// @access  Private
const getAllStudents = async (req, res) => {
    try {
        // Find all users who are students, exclude passwords
        const students = await User.find({ role: 'student' }).select('-password');
        res.json(students);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get specific user profile by ID (To view someone else's profile)
// @route   GET /api/users/:id
// @access  Private
const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        if (user) {
            const userPosts = await Post.find({ author: user._id }).sort({ createdAt: -1 });
            res.json({
                ...user._doc,
                posts: userPosts
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Invalid User ID' });
    }
};

module.exports = { getUserProfile, updateUserProfile, getAllStudents, getUserById };