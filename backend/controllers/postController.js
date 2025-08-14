const Post = require("../models/Post");
const User = require("../models/User");

// Create a new post
exports.createPost = async (req, res) => {
    try {
        const { text } = req.body;
        const image = req.file ? req.file.filename : null;

        const newPost = new Post({
            user: req.user.id,
            text,
            image
        });

        await newPost.save();
        res.status(201).json({ message: "Post created", post: newPost });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get all posts (for home page) — optionally shuffle
exports.getAllPosts = async (req, res) => {
    try {
        const posts = await Post.find()
            .sort({ createdAt: -1 })
            .populate("user", "username profilePic");

        // Shuffle posts (client-side shuffle also allowed)
        const shuffled = posts.sort(() => 0.5 - Math.random());

        res.json(shuffled);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get a single post by ID
exports.getPostById = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id)
            .populate("user", "username profilePic");

        if (!post) return res.status(404).json({ message: "Post not found" });
        res.json(post);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Like/unlike a post
exports.toggleLike = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ message: "Post not found" });

        const userId = req.user.id;
        const isLiked = post.likes.includes(userId);

        if (isLiked) {
            post.likes.pull(userId);
            await post.save();
            return res.json({ message: "Unliked" });
        } else {
            post.likes.push(userId);
            await post.save();
            return res.json({ message: "Liked" });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get posts by a specific user (for profile page)
exports.getPostsByUser = async (req, res) => {
    try {
        const posts = await Post.find({ user: req.params.userId })
            .sort({ createdAt: -1 })
            .populate("user", "username profilePic");

        res.json(posts);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
