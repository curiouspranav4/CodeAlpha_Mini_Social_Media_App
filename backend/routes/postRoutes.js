const express = require("express");
const router = express.Router();
const postController = require("../controllers/postController");
const auth = require("../middleware/authMiddleware");
const multer = require("multer");

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "_" + file.originalname)
});
const upload = multer({ storage });

router.post("/", auth, upload.single("image"), postController.createPost);
router.get("/", postController.getAllPosts);
router.get("/user/:userId", postController.getPostsByUser);
router.get("/id/:id", postController.getPostById);
router.put("/like/:id", auth, postController.toggleLike);

module.exports = router;
