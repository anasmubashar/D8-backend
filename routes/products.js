const express = require("express")
const router = express.Router()
const Product = require("../models/Product")

// @route   GET /api/products
// @desc    Get all products
// @access  Public
router.get("/", async (req, res) => {
  try {
    const query = {}
    const { category, search, minPrice, maxPrice, isFeatured, isOrganic, sortBy } = req.query

    if (category && category !== "all") {
      query.category = category
    }

    if (search) {
      query.name = { $regex: search, $options: "i" } // Case-insensitive search
    }

    if (minPrice) {
      query["weightOptions.price"] = { ...query["weightOptions.price"], $gte: Number(minPrice) }
    }

    if (maxPrice) {
      query["weightOptions.price"] = { ...query["weightOptions.price"], $lte: Number(maxPrice) }
    }

    if (isFeatured !== undefined) {
      query.isFeatured = isFeatured === "true"
    }

    if (isOrganic !== undefined) {
      query.isOrganic = isOrganic === "true"
    }

    // Only show active products to public
    query.isActive = true

    let productsQuery = Product.find(query)

    // Sorting
    if (sortBy) {
      if (sortBy === "price-low") {
        productsQuery = productsQuery.sort({ "weightOptions.0.price": 1 })
      } else if (sortBy === "price-high") {
        productsQuery = productsQuery.sort({ "weightOptions.0.price": -1 })
      } else if (sortBy === "rating") {
        productsQuery = productsQuery.sort({ rating: -1 })
      } else if (sortBy === "name") {
        productsQuery = productsQuery.sort({ name: 1 })
      } else if (sortBy === "featured") {
        productsQuery = productsQuery.sort({ isFeatured: -1, createdAt: -1 }) // Featured first, then by creation date
      }
    } else {
      productsQuery = productsQuery.sort({ createdAt: -1 }) // Default sort by newest
    }

    const products = await productsQuery

    res.json({
      success: true,
      data: { products },
    })
  } catch (error) {
    console.error("Get products error:", error)
    res.status(500).json({
      success: false,
      message: "Server error while fetching products",
    })
  }
})

// @route   GET /api/products/:id
// @desc    Get single product by ID
// @access  Public
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)

    if (!product || !product.isActive) {
      return res.status(404).json({
        success: false,
        message: "Product not found or is inactive",
      })
    }

    res.json({
      success: true,
      data: product,
    })
  } catch (error) {
    console.error("Get product by ID error:", error)
    res.status(500).json({
      success: false,
      message: "Server error while fetching product",
    })
  }
})

module.exports = router
