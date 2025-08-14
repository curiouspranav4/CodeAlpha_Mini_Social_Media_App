const express = require("express");
const router = express.Router();
const commentController = require("../controllers/commentController");
const auth = require("../middleware/authMiddleware");

router.post("/add/:postId", auth, commentController.addComment);
router.get("/post/:postId", commentController.getCommentsByPost);

module.exports = router;
