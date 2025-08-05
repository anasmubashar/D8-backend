const mongoose = require("mongoose")

const ProductSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please add a product name"],
      trim: true,
      maxlength: [100, "Name can not be more than 100 characters"],
    },
    shortDescription: {
      type: String,
      maxlength: [200, "Short description can not be more than 200 characters"],
    },
    description: {
      type: String,
      required: [true, "Please add a description"],
    },
    category: {
      type: String,
      required: [true, "Please specify a category"],
      enum: ["fresh", "stuffed", "organic", "gift", "other"],
    },
    price: {
      type: Number,
      required: [true, "Please add a price"],
      min: [0, "Price cannot be negative"],
    },
    images: [
      {
        url: {
          type: String,
          required: true,
        },
        alt: String,
      },
    ],
    weightOptions: [
      {
        weight: { type: String, required: true },
        price: { type: Number, required: true, min: 0 },
        stock: { type: Number, required: true, min: 0 },
      },
    ],
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    reviews: [
      {
        user: {
          type: mongoose.Schema.ObjectId,
          ref: "User",
          required: true,
        },
        rating: {
          type: Number,
          min: 1,
          max: 5,
          required: true,
        },
        comment: {
          type: String,
          required: true,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    totalSold: {
      type: Number,
      default: 0,
      min: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isOrganic: {
      type: Boolean,
      default: false,
    },
    sku: {
      type: String,
      unique: true,
      trim: true,
    },
    features: [String],
    ingredients: [String],
    nutritionFacts: {
      calories: Number,
      protein: Number,
      fat: Number,
      carbohydrates: Number,
      fiber: Number,
      sugar: Number,
      sodium: Number,
    },
    origin: String,
    shelfLife: String,
    storageInstructions: String,
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
)

// Calculate average rating
ProductSchema.methods.calculateAverageRating = function () {
  if (this.reviews.length > 0) {
    const totalRating = this.reviews.reduce((acc, review) => acc + review.rating, 0)
    this.rating = totalRating / this.reviews.length
  } else {
    this.rating = 0
  }
  this.reviewCount = this.reviews.length
}

module.exports = mongoose.model("Product", ProductSchema)
