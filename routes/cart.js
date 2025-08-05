const express = require("express")
const router = express.Router()
const { body, validationResult } = require("express-validator")
const auth = require("../middleware/auth")
const Cart = require("../models/Cart")
const Product = require("../models/Product")

// @route   GET /api/cart
// @desc    Get user's cart
// @access  Private
router.get("/", auth, async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user.id }).populate(
      "items.productId",
      "name images price stock isActive weightOptions",
    )

    if (!cart) {
      cart = new Cart({ user: req.user.id, items: [] })
      await cart.save()
    }

    // Filter out inactive products or products with invalid weight options
    cart.items = cart.items.filter((item) => {
      const product = item.productId
      if (!product || !product.isActive) {
        return false // Remove if product is not found or inactive
      }
      // Check if the specific weight option still exists and has stock
      const weightOption = product.weightOptions.find((opt) => opt.weight === item.weight)
      if (!weightOption || weightOption.stock === 0) {
        return false // Remove if weight option is invalid or out of stock
      }
      // Update item's stock and price based on current product data
      item.stock = weightOption.stock
      item.price = weightOption.price
      // Adjust quantity if it exceeds available stock
      if (item.quantity > item.stock) {
        item.quantity = item.stock
      }
      return true
    })

    await cart.save() // Save changes after filtering/updating items

    res.json({
      success: true,
      data: cart,
    })
  } catch (error) {
    console.error("Get cart error:", error)
    res.status(500).json({
      success: false,
      message: "Server error while fetching cart",
    })
  }
})

// @route   POST /api/cart/add
// @desc    Add item to cart
// @access  Private
router.post(
  "/add",
  [
    auth,
    body("productId").isMongoId().withMessage("Invalid product ID"),
    body("quantity").isInt({ min: 1 }).withMessage("Quantity must be at least 1"),
    body("weight").notEmpty().withMessage("Weight is required"),
  ],
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation errors",
        errors: errors.array(),
      })
    }

    try {
      const { productId, quantity, weight } = req.body

      // Validate product
      const product = await Product.findById(productId)
      if (!product || !product.isActive) {
        return res.status(404).json({
          success: false,
          message: "Product not found or inactive",
        })
      }

      const weightOption = product.weightOptions.find((opt) => opt.weight === weight)
      if (!weightOption) {
        return res.status(400).json({
          success: false,
          message: `Weight option ${weight} not found for product ${product.name}`,
        })
      }

      let cart = await Cart.findOne({ user: req.user.id })
      if (!cart) {
        cart = new Cart({ user: req.user.id, items: [] })
      }

      const existingItem = cart.items.find((item) => item.productId.toString() === productId && item.weight === weight)
      const currentQuantityInCart = existingItem ? existingItem.quantity : 0

      if (currentQuantityInCart + quantity > weightOption.stock) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock. Only ${weightOption.stock - currentQuantityInCart} more available.`,
        })
      }

      await cart.addItem(
        productId,
        product.name,
        product.images[0]?.url || "",
        weightOption.price,
        weight,
        quantity,
        weightOption.stock,
      )

      await cart.populate("items.productId", "name images price stock isActive weightOptions")

      res.json({
        success: true,
        message: "Item added to cart successfully",
        data: cart,
      })
    } catch (error) {
      console.error("Add item to cart error:", error)
      res.status(500).json({
        success: false,
        message: "Server error while adding item to cart",
      })
    }
  },
)

module.exports = router
