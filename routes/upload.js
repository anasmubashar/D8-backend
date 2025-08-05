const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload"); // Multer middleware

// @route   POST /api/upload/image
// @desc    Upload product image
// @access  Private/Admin
router.post("/image", (req, res) => {
  upload(req, res, (err) => {
    if (err) {
      console.error("Upload error:", err);
      return res.status(400).json({ success: false, message: err });
    }
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "No file selected" });
    }

    // Return the URL of the uploaded file
    res.json({
      success: true,
      message: "File uploaded successfully",
      data: {
        url: `/uploads/${req.file.filename}`, // This path should match your static files setup in server.js
      },
    });
  });
});

module.exports = router;
