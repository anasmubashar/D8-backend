const express = require("express")
const router = express.Router()
const { body, validationResult } = require("express-validator")
const auth = require("../middleware/auth")
const Order = require("../models/Order")
const Product = require("../models/Product")
const Cart = require("../models/Cart")

// @route   POST /api/orders
// @desc    Create a new order
// @access  Private (or Public for guest checkout)
router.post(
  "/",
  [
    // Basic validation for required fields
    body("orderItems")
      .isArray()
      .notEmpty()
      .withMessage("Order items are required"),
    body("orderItems.*.product").isMongoId().withMessage("Invalid product ID in order items"),
    body("orderItems.*.quantity").isInt({ min: 1 }).withMessage("Quantity must be at least 1"),
    body("orderItems.*.weight").notEmpty().withMessage("Weight is required for each item"),
    body("shippingAddress.firstName").notEmpty().withMessage("Shipping first name is required"),
    body("shippingAddress.lastName").notEmpty().withMessage("Shipping last name is required"),
    body("shippingAddress.email").isEmail().withMessage("Valid shipping email is required"),
    body("shippingAddress.phone").notEmpty().withMessage("Shipping phone is required"),
    body("shippingAddress.street").notEmpty().withMessage("Shipping street is required"),
    body("shippingAddress.city").notEmpty().withMessage("Shipping city is required"),
    body("shippingAddress.state").notEmpty().withMessage("Shipping state is required"),
    body("shippingAddress.zipCode").notEmpty().withMessage("Shipping zip code is required"),
    body("paymentMethod").isIn(["cod", "credit_card"]).withMessage("Invalid payment method"),
  ],
  auth, // Make this optional if you want guest checkout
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
      const { orderItems, shippingAddress, billingAddress, paymentMethod, notes } = req.body

      // Validate products and calculate prices
      let itemsPrice = 0
      const validatedItems = []

      for (const item of orderItems) {
        const product = await Product.findById(item.product)
        if (!product) {
          return res.status(404).json({
            success: false,
            message: `Product not found: ${item.product}`,
          })
        }

        if (!product.isActive) {
          return res.status(400).json({
            success: false,
            message: `Product is not available: ${product.name}`,
          })
        }

        const weightOption = product.weightOptions.find((opt) => opt.weight === item.weight)
        if (!weightOption) {
          return res.status(400).json({
            success: false,
            message: `Weight option ${item.weight} not found for product ${product.name}`,
          })
        }

        if (weightOption.stock < item.quantity) {
          return res.status(400).json({
            success: false,
            message: `Insufficient stock for ${product.name} (${item.weight}). Available: ${weightOption.stock}`,
          })
        }

        const validatedItem = {
          product: product._id,
          name: product.name,
          image: product.images[0]?.url || "",
          price: weightOption.price,
          quantity: item.quantity,
          weight: item.weight,
          sku: product.sku,
        }

        validatedItems.push(validatedItem)
        itemsPrice += weightOption.price * item.quantity
      }

      // Calculate shipping (free for orders over Rs. 5000)
      const shippingPrice = itemsPrice >= 5000 ? 0 : 299

      // Calculate tax (8%)
      const taxPrice = Math.round(itemsPrice * 0.08)

      // Calculate total
      const totalPrice = itemsPrice + shippingPrice + taxPrice

      // Create order
      const order = new Order({
        user: req.user ? req.user.id : null, // req.user comes from auth middleware
        orderItems: validatedItems,
        shippingAddress,
        billingAddress: billingAddress || shippingAddress, // Use shipping as billing if not provided
        paymentMethod,
        itemsPrice,
        shippingPrice,
        taxPrice,
        totalPrice,
        notes,
        statusHistory: [
          {
            status: "pending",
            timestamp: new Date(),
            note: "Order placed successfully",
          },
        ],
      })

      // Calculate estimated delivery
      order.calculateEstimatedDelivery()

      await order.save()

      // Update product stock and sales
      for (const item of validatedItems) {
        const productToUpdate = await Product.findById(item.product)
        if (productToUpdate) {
          const weightOptionToUpdate = productToUpdate.weightOptions.find((opt) => opt.weight === item.weight)
          if (weightOptionToUpdate) {
            weightOptionToUpdate.stock -= item.quantity
          }
          productToUpdate.totalSold += item.quantity
          await productToUpdate.save()
        }
      }

      // Clear user's cart if authenticated
      if (req.user) {
        await Cart.findOneAndUpdate({ user: req.user.id }, { $set: { items: [], totalItems: 0, totalPrice: 0 } })
      }

      res.status(201).json({
        success: true,
        message: "Order placed successfully",
        data: order,
      })
    } catch (error) {
      console.error("Create order error:", error)
      res.status(500).json({
        success: false,
        message: "Server error while creating order",
      })
    }
  },
)

// @route   GET /api/orders
// @desc    Get user's orders
// @access  Private
router.get("/", auth, async (req, res) => {
  try {
    const page = Number.parseInt(req.query.page) || 1
    const limit = Number.parseInt(req.query.limit) || 10
    const skip = (page - 1) * limit

    const orders = await Order.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("orderItems.product", "name images") // Populate product details if needed

    const total = await Order.countDocuments({ user: req.user.id })

    res.json({
      success: true,
      data: {
        orders,
        total,
        page,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Get user orders error:", error)
    res.status(500).json({
      success: false,
      message: "Server error while fetching orders",
    })
  }
})

// @route   GET /api/orders/:orderNumber
// @desc    Get single order by order number
// @access  Private (user must own the order or be admin)
router.get("/:orderNumber", auth, async (req, res) => {
  try {
    const order = await Order.findOne({ orderNumber: req.params.orderNumber }).populate(
      "orderItems.product",
      "name images",
    )

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      })
    }

    // Ensure user owns the order or is an admin
    if (order.user && order.user.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view this order",
      })
    }

    res.json({
      success: true,
      data: order,
    })
  } catch (error) {
    console.error("Get order by number error:", error)
    res.status(500).json({
      success: false,
      message: "Server error while fetching order",
    })
  }
})

module.exports = router
