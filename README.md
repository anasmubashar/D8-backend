# D8 E-commerce Backend

This is the backend for the D8 E-commerce website, built with Node.js, Express, and MongoDB.

## Features

-   User Authentication (Register, Login, Profile Management)
-   Product Management (CRUD operations, search, filter, featured products)
-   Shopping Cart Functionality
-   Order Management (Create, View, Update Status)
-   Admin Dashboard (User management, product management, order management, dashboard stats)
-   Image Uploads
-   Error Handling

## Technologies Used

-   Node.js
-   Express.js
-   MongoDB (with Mongoose ODM)
-   JWT (JSON Web Tokens) for authentication
-   Bcrypt.js for password hashing
-   Express-validator for request validation
-   Multer for file uploads
-   Dotenv for environment variables
-   Nodemon for development auto-restarts
-   Colors.js for console logging

## Setup and Installation

1.  **Clone the repository:**
    \`\`\`bash
    git clone <repository_url>
    cd d8-ecommerce-backend
    \`\`\`

2.  **Install dependencies:**
    \`\`\`bash
    npm install
    \`\`\`

3.  **Create a `.env` file:**
    Copy the content from `.env.example` to a new file named `.env` in the `backend` directory and fill in your environment variables.

    \`\`\`
    PORT=5000
    NODE_ENV=development
    MONGO_URI=mongodb://localhost:27017/d8-ecommerce
    JWT_SECRET=your_jwt_secret_key
    JWT_EXPIRES_IN=1h

    # Admin User for Seeding (Optional, will be created if not exists)
    ADMIN_FIRST_NAME=Admin
    ADMIN_LAST_NAME=User
    ADMIN_EMAIL=admin@d8dates.com
    ADMIN_PASSWORD=admin123456
    ADMIN_PHONE=03001234567

    # Frontend URL for CORS (in production)
    FRONTEND_URL=http://localhost:3000
    \`\`\`

    *   `MONGO_URI`: Your MongoDB connection string. If you're using MongoDB Atlas, get your connection string from there. For local MongoDB, it might be `mongodb://localhost:27017/d8-ecommerce`.
    *   `JWT_SECRET`: A strong, random string for JWT signing.
    *   `JWT_EXPIRES_IN`: Token expiration time (e.g., `1h`, `7d`).
    *   `ADMIN_FIRST_NAME`, `ADMIN_LAST_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_PHONE`: These are used by the seeding script to create an initial admin user. You can change them.
    *   `FRONTEND_URL`: The URL of your frontend application. This is crucial for CORS in production.

4.  **Seed the database (Optional but Recommended):**
    This script will create an admin user and some sample products.
    \`\`\`bash
    npm run seed
    \`\`\`
    To destroy all seeded data:
    \`\`\`bash
    npm run destroy
    \`\`\`

5.  **Run the server:**
    In development mode (with nodemon for auto-restarts):
    \`\`\`bash
    npm run server
    \`\`\`
    In production mode:
    \`\`\`bash
    npm start
    \`\`\`

The server will run on `http://localhost:5000` (or the `PORT` you specified).

## API Endpoints

### Authentication

-   `POST /api/auth/register`: Register a new user.
-   `POST /api/auth/login`: Authenticate user and get JWT token.

### Users

-   `GET /api/users/profile` (Private): Get logged-in user profile.
-   `PUT /api/users/profile` (Private): Update logged-in user profile.
-   `GET /api/users` (Private/Admin): Get all users.
-   `DELETE /api/users/:id` (Private/Admin): Delete a user.
-   `GET /api/users/:id` (Private/Admin): Get user by ID.
-   `PUT /api/users/:id` (Private/Admin): Update user by ID.

### Products

-   `GET /api/products`: Get all active products (with optional search, category, pagination).
-   `GET /api/products/:id`: Get a single product by ID.
-   `GET /api/products/featured`: Get featured products.

### Orders

-   `POST /api/orders` (Private/Public for guest checkout): Create a new order.
-   `GET /api/orders/myorders` (Private): Get logged-in user's orders.
-   `GET /api/orders/:id` (Private): Get order by ID.

### Cart

-   `GET /api/cart` (Private): Get user's cart.
-   `POST /api/cart` (Private): Add item to cart or update quantity.
-   `PUT /api/cart/:productId/:weight` (Private): Update item quantity in cart.
-   `DELETE /api/cart/:productId/:weight` (Private): Remove item from cart.
-   `DELETE /api/cart/clear` (Private): Clear user's cart.

### Admin (All routes require admin authentication)

-   `GET /api/admin/dashboard-stats`: Get dashboard statistics (total orders, revenue, etc.).
-   `GET /api/admin/orders`: Get all orders (with optional filters and pagination).
-   `GET /api/admin/orders/:id`: Get a single order by ID.
-   `PUT /api/admin/orders/:id/status`: Update order status.
-   `GET /api/admin/products`: Get all products (with optional filters and pagination).
-   `GET /api/admin/products/:id`: Get a single product by ID.
-   `POST /api/admin/products`: Create a new product.
-   `PUT /api/admin/products/:id`: Update a product.
-   `DELETE /api/admin/products/:id`: Delete a product.

### Uploads

-   `POST /api/upload/product-image` (Private/Admin): Upload a single product image.
-   `POST /api/upload/product-images` (Private/Admin): Upload multiple product images.

## Middleware

-   `auth.js`: Middleware for protecting routes and checking admin status.
-   `errorHandler.js`: Centralized error handling middleware.
-   `notFound.js`: Handles 404 Not Found errors.

## Utilities

-   `generateToken.js`: Generates JWT tokens.
-   `seedData.js`: Script to import/destroy sample data.
-   `db.js`: MongoDB connection setup.

## Folder Structure

\`\`\`
backend/
├── config/
│   └── db.js             # Database connection
├── middleware/
│   ├── auth.js           # Authentication middleware
│   ├── admin.js          # Admin check middleware
│   ├── errorHandler.js   # Centralized error handling
│   └── notFound.js       # 404 handler
├── models/
│   ├── User.js           # User Mongoose model
│   ├── Product.js        # Product Mongoose model
│   ├── Order.js          # Order Mongoose model
│   └── Cart.js           # Cart Mongoose model
├── routes/
│   ├── auth.js           # Authentication routes
│   ├── users.js          # User management routes
│   ├── products.js       # Product routes
│   ├── orders.js         # Order routes
│   ├── cart.js           # Cart routes
│   ├── admin.js          # Admin-specific routes
│   └── upload.js         # File upload routes
├── uploads/              # Directory for uploaded images (created automatically)
├── utils/
│   ├── generateToken.js  # JWT token generation
│   ├── seedData.js       # Script for seeding database
│   └── data/             # Sample data for seeding
│       ├── users.js
│       └── products.js
├── .env.example          # Example environment variables
├── server.js             # Main server file
└── package.json          # Project dependencies and scripts
\`\`\`
\`\`\`
