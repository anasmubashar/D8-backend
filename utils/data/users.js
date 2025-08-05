const users = [
  {
    firstName: "John",
    lastName: "Doe",
    email: "john@example.com",
    password: "password123", // This will be hashed by the model's pre-save hook
    phone: "03001234567",
    role: "user",
    isActive: true,
    emailVerified: true,
  },
  {
    firstName: "Jane",
    lastName: "Smith",
    email: "jane@example.com",
    password: "password123",
    phone: "03007654321",
    role: "user",
    isActive: true,
    emailVerified: true,
  },
  {
    firstName: "Admin",
    lastName: "User",
    email: "admin@d8dates.com",
    password: "admin123456",
    phone: "03001112233",
    role: "admin",
    isActive: true,
    emailVerified: true,
  },
]

module.exports = users
