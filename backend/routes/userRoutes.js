// routes/userRoutes.js
const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const auth = require("../middleware/authMiddleware");
const multer = require("multer");

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, "uploads/"),
    filename: (req, file, cb) => cb(null, Date.now() + "_" + file.originalname)
});
const upload = multer({ storage });

router.get("/me", auth, userController.getMyProfile);
router.get("/id/:id", userController.getUserById);

router.put("/update", auth, upload.single("profilePic"), userController.updateProfile);
router.put("/change-password", auth, userController.updatePassword);

module.exports = router;
