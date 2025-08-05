const express = require("express");
const router = express.Router();
const { body, validationResult } = require("express-validator");
const Product = require("../models/Product");
const Order = require("../models/Order");
const User = require("../models/User");

// @route   GET /api/admin/dashboard-stats
// @desc    Get dashboard statistics
// @access  Private/Admin
router.get("/dashboard-stats", async (req, res) => {
  try {
    const totalSales = await Order.aggregate([
      { $match: { orderStatus: "delivered" } }, // Only count delivered orders for sales
      { $group: { _id: null, total: { $sum: "$totalPrice" } } },
    ]);

    const totalOrders = await Order.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalCustomers = await User.countDocuments({ role: "user" });

    res.json({
      success: true,
      data: {
        totalSales: totalSales[0]?.total || 0,
        totalOrders,
        totalProducts,
        totalCustomers,
      },
    });
  } catch (error) {
    console.error("Get dashboard stats error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching dashboard stats",
    });
  }
});

// @route   GET /api/admin/products
// @desc    Get all products (admin view)
// @access  Private/Admin
router.get("/products", async (req, res) => {
  try {
    const { sortBy, limit } = req.query;
    let productsQuery = Product.find({});

    if (sortBy === "totalSold") {
      productsQuery = productsQuery.sort({ totalSold: -1 });
    } else {
      productsQuery = productsQuery.sort({ createdAt: -1 }); // Default sort
    }

    if (limit) {
      productsQuery = productsQuery.limit(Number(limit));
    }

    const products = await productsQuery;

    res.json({
      success: true,
      data: { products },
    });
  } catch (error) {
    console.error("Get admin products error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching products",
    });
  }
});

// @route   POST /api/admin/products
// @desc    Create a new product
// @access  Private/Admin
router.post(
  "/products",
  [
    body("name").notEmpty().withMessage("Product name is required"),
    body("description").notEmpty().withMessage("Description is required"),
    body("category")
      .notEmpty()
      .isIn(["fresh", "stuffed", "organic", "gift", "other"])
      .withMessage("Valid category is required"),
    body("price")
      .isFloat({ min: 0 })
      .withMessage("Price must be a non-negative number"),
    body("images")
      .isArray({ min: 1 })
      .withMessage("At least one image is required"),
    body("images.*.url")
      .notEmpty()
      .isURL()
      .withMessage("Each image must have a valid URL"),
    body("weightOptions")
      .isArray({ min: 1 })
      .withMessage("At least one weight option is required"),
    body("weightOptions.*.weight")
      .notEmpty()
      .withMessage("Weight is required for each option"),
    body("weightOptions.*.price")
      .isFloat({ min: 0 })
      .withMessage("Price must be a non-negative number for each option"),
    body("weightOptions.*.stock")
      .isInt({ min: 0 })
      .withMessage("Stock must be a non-negative integer for each option"),
    body("sku")
      .optional()
      .trim()
      .isLength({ min: 1 })
      .withMessage("SKU cannot be empty if provided"),
    body("isFeatured").isBoolean().optional(),
    body("isOrganic").isBoolean().optional(),
    body("isActive").isBoolean().optional(),
    body("features")
      .optional()
      .isArray()
      .withMessage("Features must be an array of strings"),
    body("ingredients")
      .optional()
      .isArray()
      .withMessage("Ingredients must be an array of strings"),
    body("nutritionFacts")
      .optional()
      .isObject()
      .withMessage("Nutrition facts must be an object"),
    body("nutritionFacts.calories")
      .optional()
      .isFloat({ min: 0 })
      .withMessage("Calories must be a non-negative number"),
    body("nutritionFacts.protein")
      .optional()
      .isFloat({ min: 0 })
      .withMessage("Protein must be a non-negative number"),
    body("nutritionFacts.fat")
      .optional()
      .isFloat({ min: 0 })
      .withMessage("Fat must be a non-negative number"),
    body("nutritionFacts.carbohydrates")
      .optional()
      .isFloat({ min: 0 })
      .withMessage("Carbohydrates must be a non-negative number"),
    body("nutritionFacts.fiber")
      .optional()
      .isFloat({ min: 0 })
      .withMessage("Fiber must be a non-negative number"),
    body("nutritionFacts.sugar")
      .optional()
      .isFloat({ min: 0 })
      .withMessage("Sugar must be a non-negative number"),
    body("nutritionFacts.sodium")
      .optional()
      .isFloat({ min: 0 })
      .withMessage("Sodium must be a non-negative number"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation errors",
        errors: errors.array(),
      });
    }

    try {
      const product = await Product.create(req.body);
      res.status(201).json({
        success: true,
        message: "Product created successfully",
        data: product,
      });
    } catch (error) {
      console.error("Create product error:", error);
      res.status(500).json({
        success: false,
        message: "Server error while creating product",
      });
    }
  }
);

// @route   DELETE /api/admin/products/:id
// @desc    Delete a product
// @access  Private/Admin
router.delete("/products/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    await product.deleteOne();

    res.json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Delete product error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while deleting product",
    });
  }
});

// @route   GET /api/admin/orders
// @desc    Get all orders (admin view)
// @access  Private/Admin
router.get("/orders", async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate("user", "firstName lastName email"); // Populate user info
    res.json({
      success: true,
      data: { orders },
    });
  } catch (error) {
    console.error("Get admin orders error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching orders",
    });
  }
});

// @route   PUT /api/admin/orders/:id/status
// @desc    Update order status
// @access  Private/Admin
router.put(
  "/orders/:id/status",
  [
    body("status")
      .isIn(["pending", "confirmed", "shipped", "delivered", "cancelled"])
      .withMessage("Invalid status"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation errors",
        errors: errors.array(),
      });
    }

    try {
      const order = await Order.findById(req.params.id);
      if (!order) {
        return res.status(404).json({
          success: false,
          message: "Order not found",
        });
      }

      const { status, note, trackingNumber } = req.body;

      order.orderStatus = status;
      if (trackingNumber) order.trackingNumber = trackingNumber;

      // Add to status history
      order.statusHistory.push({
        status,
        timestamp: new Date(),
        note: note || `Order status updated to ${status}`,
      });

      // Set delivered date if status is delivered
      if (status === "delivered") {
        order.deliveredAt = new Date();
        order.paymentStatus = "paid"; // COD payment completed
      }

      // Set cancelled date if status is cancelled
      if (status === "cancelled") {
        order.cancelledAt = new Date();

        // Restore product stock
        for (const item of order.orderItems) {
          const productToUpdate = await Product.findById(item.product);
          if (productToUpdate) {
            const weightOptionToUpdate = productToUpdate.weightOptions.find(
              (opt) => opt.weight === item.weight
            );
            if (weightOptionToUpdate) {
              weightOptionToUpdate.stock += item.quantity;
            }
            productToUpdate.totalSold -= item.quantity; // Decrement total sold
            await productToUpdate.save();
          }
        }
      }

      await order.save();

      res.json({
        success: true,
        message: "Order status updated successfully",
        data: order,
      });
    } catch (error) {
      console.error("Update order status error:", error);
      res.status(500).json({
        success: false,
        message: "Server error while updating order status",
      });
    }
  }
);

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Private/Admin
router.get("/users", async (req, res) => {
  try {
    const page = Number.parseInt(req.query.page) || 1;
    const limit = Number.parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.isActive !== undefined) {
      filter.isActive = req.query.isActive === "true";
    }

    const users = await User.find(filter).skip(skip).limit(limit);
    const total = await User.countDocuments(filter);

    res.json({
      success: true,
      data: {
        users,
        total,
        page,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching users",
    });
  }
});

// @route   PUT /api/admin/users/:id/status
// @desc    Toggle user active status
// @access  Private/Admin
router.put(
  "/users/:id/status",
  [body("isActive").isBoolean().withMessage("isActive must be a boolean")],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation errors",
        errors: errors.array(),
      });
    }

    try {
      const user = await User.findById(req.params.id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      // Prevent deactivating the currently logged-in admin
      if (user._id.toString() === req.user.id) {
        return res.status(400).json({
          success: false,
          message: "Cannot change status of your own admin account",
        });
      }

      user.isActive = req.body.isActive;
      await user.save();

      res.json({
        success: true,
        message: `User status updated to ${
          user.isActive ? "active" : "inactive"
        }`,
        data: user,
      });
    } catch (error) {
      console.error("Toggle user status error:", error);
      res.status(500).json({
        success: false,
        message: "Server error while updating user status",
      });
    }
  }
);

module.exports = router;
