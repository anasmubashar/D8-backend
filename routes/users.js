const express = require("express")
const router = express.Router()
const asyncHandler = require("express-async-handler")
const { body, validationResult } = require("express-validator")
const User = require("../models/User")
const auth = require("../middleware/auth")
const admin = require("../middleware/admin")

// @route   GET /api/users/profile
// @desc    Get logged in user profile
// @access  Private
router.get(
  "/profile",
  auth,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id).select("-password") // Exclude password

    if (user) {
      res.json({ success: true, data: user })
    } else {
      res.status(404).json({ success: false, message: "User not found" })
    }
  }),
)

// @route   PUT /api/users/profile
// @desc    Update logged in user profile
// @access  Private
router.put(
  "/profile",
  auth,
  [
    body("firstName").optional().notEmpty().withMessage("First name cannot be empty"),
    body("lastName").optional().notEmpty().withMessage("Last name cannot be empty"),
    body("email").optional().isEmail().withMessage("Please include a valid email"),
    body("phone")
      .optional()
      .matches(/^(\+92|0)?[0-9]{10}$/)
      .withMessage("Valid Pakistani phone number is required"),
    body("password").optional().isLength({ min: 6 }).withMessage("Password must be 6 or more characters"),
  ],
  asyncHandler(async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation errors",
        errors: errors.array(),
      })
    }

    const user = await User.findById(req.user.id)

    if (user) {
      user.firstName = req.body.firstName || user.firstName
      user.lastName = req.body.lastName || user.lastName
      user.email = req.body.email || user.email
      user.phone = req.body.phone || user.phone

      if (req.body.password) {
        user.password = req.body.password // Password hashing is handled by pre-save hook
      }

      const updatedUser = await user.save()

      res.json({
        success: true,
        message: "Profile updated successfully",
        data: {
          _id: updatedUser._id,
          firstName: updatedUser.firstName,
          lastName: updatedUser.lastName,
          fullName: updatedUser.fullName,
          email: updatedUser.email,
          phone: updatedUser.phone,
          role: updatedUser.role,
          isActive: updatedUser.isActive,
          emailVerified: updatedUser.emailVerified,
        },
      })
    } else {
      res.status(404).json({ success: false, message: "User not found" })
    }
  }),
)

module.exports = router
