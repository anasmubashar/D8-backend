const mongoose = require("mongoose");
const dotenv = require("dotenv");
const colors = require("colors");
const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");
const Cart = require("../models/Cart");
const connectDB = require("../config/db");

dotenv.config();
connectDB();

const seedAdmin = {
  firstName: process.env.ADMIN_FIRST_NAME || "Admin",
  lastName: process.env.ADMIN_LAST_NAME || "User",
  email: process.env.ADMIN_EMAIL || "admin@d8dates.com",
  password: process.env.ADMIN_PASSWORD || "admin123456",
  phone: process.env.ADMIN_PHONE || "03001234567",
  role: "admin",
  isActive: true,
  emailVerified: true,
};

const seedProducts = [
  {
    name: "Choco Bliss",
    description: "Choco-Date with Almond Sugar Boiled Confectionery",
    shortDescription: "Premium Choco-Date.",
    images: [
      {
        url: "https://res.cloudinary.com/dlaah0cse/image/upload/v1754349267/choco-bliss_murjki.jpg",
        alt: "Premium Medjool Dates",
      },
    ],
    category: "stuffed",
    brand: "D8 Dates",
    price: 600,
    weightOptions: [
      { weight: "250g", price: 600, stock: 3 },
      { weight: "500g", price: 1200, stock: 4 },
    ],
    tags: ["medjool", "fresh", "premium", "sweet"],
    ingredients: ["Medjool Dates"],
    features: ["Naturally Sweet", "Rich in Fiber", "Energy Booster"],
    nutritionFacts: {
      calories: 277,
      protein: 1.8,
      fat: 0.15,
      carbohydrates: 75,
      fiber: 6.7,
      sugar: 66.5,
    },
    isFeatured: true,
    isOrganic: false,
    isActive: true,
    rating: 4.9,
    reviewCount: 120,
    totalSold: 500,
    origin: "Jordan Valley",
    shelfLife: "12 months",
    storageInstructions:
      "Store in a cool, dry place or refrigerate for extended freshness.",
  },
];

const importData = async () => {
  try {
    // Clear existing data
    // await User.deleteMany({})
    await Product.deleteMany({});
    // await Order.deleteMany({})
    // await Cart.deleteMany({})
    // console.log("Cleared existing data".red.inverse)

    // Create admin user
    // const adminUser = new User(seedAdmin);
    // await adminUser.save();
    // console.log("Admin user created".green.inverse);

    // // Create products
    await Product.insertMany(seedProducts);
    console.log("Products created".green.inverse);

    console.log("Database seeded successfully!".green.inverse);
    process.exit(0);
  } catch (error) {
    console.error(`${error}`.red.inverse);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await User.deleteMany({});
    await Product.deleteMany({});
    await Order.deleteMany({});
    await Cart.deleteMany({});
    console.log("Data Destroyed!".red.inverse);
    process.exit(0);
  } catch (error) {
    console.error(`${error}`.red.inverse);
    process.exit(1);
  }
};

if (process.argv[2] === "-d") {
  destroyData();
} else {
  importData();
}
