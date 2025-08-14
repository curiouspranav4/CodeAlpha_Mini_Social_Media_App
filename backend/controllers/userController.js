const bcrypt = require("bcryptjs");
const User = require("../models/User");
const jwt = require("jsonwebtoken");

// Get own profile
exports.getMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
};


// Get user by ID (for viewing other profiles)
exports.getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select("-password");
        if (!user) return res.status(404).json({ message: "User not found" });
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Update profile info (requires password to confirm)
exports.updateProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        const { username, password } = req.body;
        if (username) user.username = username;
        if (password) user.password = password; // Will be hashed in pre-save

        if (req.file) {
            user.profilePic = req.file.filename;
        }

        await user.save();

        // Don't send password back
        const userSafe = {
            id: user._id,
            username: user.username,
            email: user.email,
            profilePic: user.profilePic,
        };

        res.json(userSafe);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


// Update only password
exports.updatePassword = async (req, res) => {
    try {
        const { oldPassword, newPassword, confirmNewPassword } = req.body;

        if (newPassword !== confirmNewPassword)
            return res.status(400).json({ message: "Passwords do not match" });

        const user = await User.findById(req.user.id);
        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch)
            return res.status(401).json({ message: "Incorrect old password" });

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        res.json({ message: "Password updated" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
