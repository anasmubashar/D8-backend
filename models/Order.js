const mongoose = require("mongoose")

const OrderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: false, // Allow guest orders
    },
    orderItems: [
      {
        product: {
          type: mongoose.Schema.ObjectId,
          ref: "Product",
          required: true,
        },
        name: { type: String, required: true },
        image: { type: String },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true },
        weight: { type: String, required: true },
        sku: { type: String },
      },
    ],
    shippingAddress: {
      firstName: { type: String, required: true },
      lastName: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      zipCode: { type: String, required: true },
      country: { type: String, default: "Pakistan" },
    },
    billingAddress: {
      firstName: { type: String },
      lastName: { type: String },
      email: { type: String },
      phone: { type: String },
      street: { type: String },
      city: { type: String },
      state: { type: String },
      zipCode: { type: String },
      country: { type: String, default: "Pakistan" },
    },
    paymentMethod: {
      type: String,
      required: [true, "Please select a payment method"],
      enum: ["cod", "credit_card"],
      default: "cod",
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "refunded", "failed"],
      default: "pending",
    },
    itemsPrice: {
      type: Number,
      required: true,
      default: 0.0,
    },
    shippingPrice: {
      type: Number,
      required: true,
      default: 0.0,
    },
    taxPrice: {
      type: Number,
      required: true,
      default: 0.0,
    },
    totalPrice: {
      type: Number,
      required: true,
      default: 0.0,
    },
    orderStatus: {
      type: String,
      enum: ["pending", "confirmed", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
    statusHistory: [
      {
        status: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
        note: String,
      },
    ],
    trackingNumber: String,
    deliveredAt: Date,
    cancelledAt: Date,
    estimatedDelivery: Date,
    orderNumber: {
      type: String,
      unique: true,
    },
    notes: String,
  },
  {
    timestamps: true,
  },
)

// Generate order number
OrderSchema.pre("save", async function (next) {
  if (this.isNew) {
    const date = new Date()
    const year = date.getFullYear().toString().slice(-2)
    const month = (date.getMonth() + 1).toString().padStart(2, "0")
    const day = date.getDate().toString().padStart(2, "0")

    // Find the last order of the day
    const lastOrder = await this.constructor
      .findOne({
        orderNumber: new RegExp(`^D8${year}${month}${day}`),
      })
      .sort({ orderNumber: -1 })

    let sequence = 1
    if (lastOrder) {
      const lastSequence = Number.parseInt(lastOrder.orderNumber.slice(-4))
      sequence = lastSequence + 1
    }

    this.orderNumber = `D8${year}${month}${day}${sequence.toString().padStart(4, "0")}`
  }
  next()
})

// Add status to history when status changes
OrderSchema.pre("save", function (next) {
  if (this.isModified("orderStatus") && !this.isNew) {
    this.statusHistory.push({
      status: this.orderStatus,
      timestamp: new Date(),
    })
  }
  next()
})

// Calculate estimated delivery date
OrderSchema.methods.calculateEstimatedDelivery = function () {
  const deliveryDays =
    this.shippingAddress.city.toLowerCase() === "karachi" ||
    this.shippingAddress.city.toLowerCase() === "lahore" ||
    this.shippingAddress.city.toLowerCase() === "islamabad"
      ? 2
      : 4

  const estimatedDate = new Date()
  estimatedDate.setDate(estimatedDate.getDate() + deliveryDays)
  this.estimatedDelivery = estimatedDate
}

// Get total quantity of items
OrderSchema.virtual("totalQuantity").get(function () {
  return this.orderItems.reduce((total, item) => total + item.quantity, 0)
})

// Check if order can be cancelled
OrderSchema.virtual("canBeCancelled").get(function () {
  return ["pending", "confirmed"].includes(this.orderStatus)
})

// Ensure virtual fields are serialized
OrderSchema.set("toJSON", { virtuals: true })

module.exports = mongoose.model("Order", OrderSchema)
