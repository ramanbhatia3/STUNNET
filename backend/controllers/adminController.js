const User = require('../models/User');
const Request = require('../models/Request');
const bcrypt = require('bcryptjs');

// ==========================================
// PUBLIC REQUEST SUBMISSION (No Token Needed)
// ==========================================

// @desc    Submit an Account Creation Request
// @route   POST /api/hub/requests/account
// @access  Public
const requestAccountCreation = async (req, res) => {
    const { rollNo, name, course, branch, requestedPassword } = req.body;

    if (!rollNo || !name || !requestedPassword) {
        return res.status(400).json({ message: 'Roll Number, Name, and Password are required.' });
    }

    try {
        const userExists = await User.findOne({ rollNo });
        if (userExists) {
            return res.status(400).json({ message: 'An account with this Roll Number already exists.' });
        }

        const existingRequest = await Request.findOne({ rollNo, type: 'account_creation', status: 'pending' });
        if (existingRequest) {
            return res.status(400).json({ message: 'A pending account creation request already exists for this Roll Number.' });
        }

        const newRequest = await Request.create({
            type: 'account_creation',
            rollNo,
            name,
            course: course || 'B.Tech',
            branch: branch || 'CSE',
            requestedPassword
        });

        res.status(201).json({ message: 'Account request submitted successfully! Please wait for Admin approval.', request: newRequest });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Submit a Password Reset Request
// @route   POST /api/hub/requests/reset-password
// @access  Public
const requestPasswordReset = async (req, res) => {
    const { rollNo, reason, requestedPassword } = req.body;

    if (!rollNo || !requestedPassword) {
        return res.status(400).json({ message: 'Roll Number and New Requested Password are required.' });
    }

    try {
        const userExists = await User.findOne({ rollNo });
        if (!userExists) {
            return res.status(404).json({ message: 'No registered student found with this Roll Number.' });
        }

        const newRequest = await Request.create({
            type: 'password_reset',
            rollNo,
            name: userExists.name,
            reason: reason || 'Forgotten password / Account locked',
            requestedPassword
        });

        res.status(201).json({ message: 'Password reset request sent to Admin. You will be able to log in once approved.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ==========================================
// ADMIN DASHBOARD CONTROLLERS (Admin Only)
// ==========================================

// @desc    Get all pending system requests
// @route   GET /api/hub/admin/requests
// @access  Private/Admin
const getPendingRequests = async (req, res) => {
    try {
        const requests = await Request.find({ status: 'pending' }).sort({ createdAt: -1 });
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching requests.' });
    }
};

// @desc    Approve or Reject a request
// @route   PUT /api/hub/admin/requests/:id
// @access  Private/Admin
const processRequest = async (req, res) => {
    const { action } = req.body; // 'approve' or 'reject'

    try {
        const request = await Request.findById(req.params.id);
        if (!request) return res.status(404).json({ message: 'Request not found.' });

        if (action === 'reject') {
            request.status = 'rejected';
            await request.save();
            return res.json({ message: 'Request rejected successfully.' });
        }

        if (action === 'approve') {
            if (request.type === 'account_creation') {
                const userExists = await User.findOne({ rollNo: request.rollNo });
                if (userExists) {
                    request.status = 'rejected';
                    await request.save();
                    return res.status(400).json({ message: 'User already exists. Marked request as rejected.' });
                }

                await User.create({
                    role: 'student',
                    rollNo: request.rollNo,
                    name: request.name,
                    course: request.course,
                    branch: request.branch,
                    password: request.requestedPassword
                });

            } else if (request.type === 'password_reset') {
                const user = await User.findOne({ rollNo: request.rollNo });
                if (!user) return res.status(404).json({ message: 'Associated user no longer exists.' });

                
                const salt = await bcrypt.genSalt(10);
                user.password = await bcrypt.hash(request.requestedPassword, salt);
                await user.save();
            }

            request.status = 'approved';
            await request.save();
            res.json({ message: `Successfully approved ${request.type === 'account_creation' ? 'account creation' : 'password reset'} for ${request.rollNo}!` });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Directly Create a Student (Manual Admin Override)
// @route   POST /api/hub/admin/users
// @access  Private/Admin
const directCreateStudent = async (req, res) => {
    const { rollNo, name, password, course, branch } = req.body;

    try {
        const userExists = await User.findOne({ rollNo });
        if (userExists) return res.status(400).json({ message: 'Student Roll Number already registered.' });

        const user = await User.create({
            role: 'student',
            rollNo,
            name,
            password: password || 'stunnet123', 
            course: course || 'B.Tech',
            branch: branch || 'CSE'
        });

        res.status(201).json({ message: 'Student account created directly!', user });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Directly Change Any User's Password (Manual Admin Override)
// @route   PUT /api/hub/admin/users/:id/password
// @access  Private/Admin
const directChangePassword = async (req, res) => {
    const { newPassword } = req.body;
    if (!newPassword) return res.status(400).json({ message: 'New password is required.' });

    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found.' });

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        await user.save();

        res.json({ message: `Password updated successfully for ${user.name} (${user.rollNo}).` });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    requestAccountCreation,
    requestPasswordReset,
    getPendingRequests,
    processRequest,
    directCreateStudent,
    directChangePassword
};