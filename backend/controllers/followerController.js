const Follower = require("../models/Follower");
const User = require("../models/User");

// Toggle follow/unfollow a user
exports.toggleFollow = async (req, res) => {
    try {
        const followerId = req.user.id;
        const followingId = req.params.id;

        if (followerId === followingId) {
            return res.status(400).json({ message: "You cannot follow yourself." });
        }

        const existing = await Follower.findOne({
            follower: followerId,
            following: followingId
        });

        if (existing) {
            await existing.deleteOne();
            return res.json({ message: "Unfollowed" });
        } else {
            await Follower.create({ follower: followerId, following: followingId });
            return res.json({ message: "Followed" });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get list of followers for a user
exports.getFollowers = async (req, res) => {
    try {
        const followers = await Follower.find({ following: req.params.id })
            .populate("follower", "username profilePic");

        res.json(followers.map(f => f.follower));
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get list of users the current user is following
exports.getFollowing = async (req, res) => {
    try {
        const following = await Follower.find({ follower: req.params.id })
            .populate("following", "username profilePic");

        res.json(following.map(f => f.following));
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};


exports.isFollowing = async (req, res) => {
    try {
        const followerId = req.user.id;
        const followingId = req.params.id;

        const exists = await Follower.findOne({
            follower: followerId,
            following: followingId
        });

        res.json({ isFollowing: !!exists });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
