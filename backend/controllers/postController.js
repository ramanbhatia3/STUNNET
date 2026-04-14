const Post = require('../models/Post');

// @desc    Create a new post (Blog, Lost&Found, or Announcement)
// @route   POST /api/posts
// @access  Private
const createPost = async (req, res) => {
    const { type, title, content, itemStatus } = req.body;

    // Only admins can post announcements
    if (type === 'announcement' && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Only admins can post announcements.' });
    }

    // Get image paths if files were uploaded
    let imagePaths = [];
    if (req.files && req.files.length > 0) {
        imagePaths = req.files.map(file => `/${file.path.replace(/\\/g, '/')}`);
    }

    try {
        const post = await Post.create({
            author: req.user._id,
            type,
            title,
            content,
            images: imagePaths,
            itemStatus: type === 'lost-found' ? (itemStatus || 'lost') : null
        });

        res.status(201).json(post);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get all posts (The personalized feed)
// @route   GET /api/posts
// @access  Private
const getPosts = async (req, res) => {
    const { type } = req.query; // filtering like /api/posts?type=blog

    let query = {};
    if (type) query.type = type;

    try {
        const posts = await Post.find(query)
            .populate('author', 'name rollNo profilePicture branch') // Get author details
            .populate('comments.user', 'name profilePicture') // Get comment author details
            .sort({ createdAt: -1 }); // Newest first

        res.json(posts);
    } catch (error) {
        res.status(500).json({ message: 'Server Error fetching posts' });
    }
};

// @desc    Toggle Like on a post
// @route   PUT /api/posts/:id/like
// @access  Private
const toggleLike = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });

        // if user already liked the post
        const alreadyLiked = post.likes.includes(req.user._id);

        if (alreadyLiked) {
            // Unlike
            post.likes = post.likes.filter(id => id.toString() !== req.user._id.toString());
        } else {
            // Like 
            post.likes.push(req.user._id);
        }

        await post.save();
        res.json({ message: alreadyLiked ? 'Post unliked' : 'Post liked', likesCount: post.likes.length });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add a comment to a post
// @route   POST /api/posts/:id/comment
// @access  Private
const addComment = async (req, res) => {
    const { text } = req.body;

    if (!text) return res.status(400).json({ message: 'Comment text is required' });

    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: 'Post not found' });

        const newComment = {
            user: req.user._id,
            text
        };

        post.comments.push(newComment);
        await post.save();

        res.status(201).json(post.comments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createPost, getPosts, toggleLike, addComment };