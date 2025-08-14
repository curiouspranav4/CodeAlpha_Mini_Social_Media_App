const Comment = require("../models/Comment");
const User = require("../models/User");

// Add a new comment to a post
exports.addComment = async (req, res) => {
    try {
        const { text } = req.body;
        const postId = req.params.postId;

        if (!text) return res.status(400).json({ message: "Comment cannot be empty" });

        const newComment = await Comment.create({
            post: postId,
            user: req.user.id,
            text
        });

        const populatedComment = await newComment.populate("user", "username profilePic");

        res.status(201).json(populatedComment);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get all comments for a specific post
exports.getCommentsByPost = async (req, res) => {
    try {
        const comments = await Comment.find({ post: req.params.postId })
            .sort({ createdAt: -1 })
            .populate("user", "username profilePic");

        res.json(comments);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
