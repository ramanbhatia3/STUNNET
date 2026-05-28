const express = require('express');
const router = express.Router();
const { 
    uploadResource, getResources, toggleResourceUpvote, 
    createJob, getJobs 
} = require('../controllers/hubController');
const { protect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

// Resource Vault Routes
router.route('/resources')
    .get(protect, getResources)
    .post(protect, upload.single('file'), uploadResource);

router.put('/resources/:id/upvote', protect, toggleResourceUpvote);

// Placements Cell Routes
router.route('/jobs')
    .get(protect, getJobs)
    .post(protect, createJob);

module.exports = router;