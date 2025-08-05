const mongoose = require("mongoose")

const CartItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.ObjectId,
    ref: "Product",
    required: true,
  },
  name: { type: String, required: true },
  image: { type: String },
  price: { type: Number, required: true },
  weight: { type: String, required: true },
  quantity: {
    type: Number,
    required: true,
    min: [1, "Quantity can not be less than 1"],
  },
  stock: { type: Number, required: true }, // Store current stock for reference
})

const CartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    items: [CartItemSchema],
    totalItems: {
      type: Number,
      default: 0,
    },
    totalPrice: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
)

// Calculate total items and total price before saving
CartSchema.pre("save", function (next) {
  this.totalItems = this.items.reduce((acc, item) => acc + item.quantity, 0)
  this.totalPrice = this.items.reduce((acc, item) => acc + item.quantity * item.price, 0)
  next()
})

// Method to add or update item in cart
CartSchema.methods.addItem = function (productId, name, image, price, weight, quantity, stock) {
  const existingItemIndex = this.items.findIndex(
    (item) => item.productId.toString() === productId.toString() && item.weight === weight,
  )

  if (existingItemIndex > -1) {
    // Update quantity if item exists
    this.items[existingItemIndex].quantity += quantity
    // Ensure quantity does not exceed stock
    if (this.items[existingItemIndex].quantity > stock) {
      this.items[existingItemIndex].quantity = stock
    }
  } else {
    // Add new item
    this.items.push({ productId, name, image, price, weight, quantity, stock })
  }
  return this.save()
}

// Method to update item quantity
CartSchema.methods.updateItemQuantity = function (productId, weight, quantity) {
  const itemIndex = this.items.findIndex(
    (item) => item.productId.toString() === productId.toString() && item.weight === weight,
  )

  if (itemIndex > -1) {
    if (quantity <= 0) {
      this.items.splice(itemIndex, 1) // Remove if quantity is 0 or less
    } else {
      // Ensure quantity does not exceed stock
      if (quantity > this.items[itemIndex].stock) {
        this.items[itemIndex].quantity = this.items[itemIndex].stock
      } else {
        this.items[itemIndex].quantity = quantity
      }
    }
  }
  return this.save()
}

// Method to remove item from cart
CartSchema.methods.removeItem = function (productId, weight) {
  this.items = this.items.filter(
    (item) => !(item.productId.toString() === productId.toString() && item.weight === weight),
  )
  return this.save()
}

module.exports = mongoose.model("Cart", CartSchema)
