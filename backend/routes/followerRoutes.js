const express = require("express");
const router = express.Router();
const followerController = require("../controllers/followerController");
const auth = require("../middleware/authMiddleware");

router.get("/check/:id", auth, followerController.isFollowing);
router.put("/toggle/:id", auth, followerController.toggleFollow);
router.get("/of/:id", followerController.getFollowers);       // followers of user
router.get("/to/:id", followerController.getFollowing);       // user following list

module.exports = router;
