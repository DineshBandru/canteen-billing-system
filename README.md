# Canteen Billing System

## Project Overview
A full-stack web application for Geetanjali Canteen that allows students to select food items, generate bills with automatic GST calculation, and store orders in MongoDB Atlas.

## Problem Statement
Students need an efficient way to place food orders with:
- Fixed menu pricing
- Automatic billing calculation
- GST computation (5%)
- Order persistence
- Unique order tracking

## Features
- Display menu with fixed prices (Veg biryani ₹120, Masala dosa ₹60, Tea ₹15)
- Dynamic quantity selection for food items
- Input validation (name, quantities)
- Server-side price verification
- Automatic bill calculation using integer paise for precision
- GST 5% calculation
- Sequential order number generation (ORD-1001, ORD-1002...)
- MongoDB Atlas integration
- Bill display page with order retrieval
- Responsive design

## Technology Stack
- **Frontend**: HTML5, CSS3, Bootstrap 5, Vanilla JavaScript ES6+
- **Backend**: Node.js, Express.js
- **Database**: MongoDB Atlas (native driver)
- **Environment**: dotenv
- **HTTP Client**: Fetch API

## Folder Structure
```
CanteenBillingSystem/
├── public/
│   ├── index.html          # Order input page
│   ├── bill.html           # Bill output page
│   ├── css/
│   │   └── styles.css      # Responsive styles
│   └── js/
│       ├── order.js        # Order form logic
│       └── bill.js         # Bill display logic
├── config/
│   └── db.js               # MongoDB connection
├── routes/
│   └── orderRoutes.js      # API route definitions
├── controllers/
│   └── orderController.js  # Business logic
├── utils/
│   └── billing.js          # Validation and calculation
├── server.js               # Express server
├── package.json
├── .env                    # Environment variables (not in repo)
├── .env.example           # Environment template
├── .gitignore
└── README.md
```

## File Responsibilities

### Backend Files

#### server.js
- Load environment variables
- Initialize Express application
- Configure JSON parsing middleware
- Serve static frontend files from `public/`
- Register API routes
- Connect to MongoDB before starting server
- Handle unknown routes and errors
- Graceful shutdown

#### config/db.js
**Functions:**
- `connectDB()` - Establishes MongoDB connection
- `getDB()` - Returns active database instance
- `initializeCollections()` - Creates indexes and initializes counter
- `closeDB()` - Closes connection on shutdown

#### routes/orderRoutes.js
- `GET /api/menu` → getMenuItems
- `POST /api/orders` → createOrder
- `GET /api/orders/:id` → getOrderById

#### controllers/orderController.js
**Functions:**
- `getMenuItems()` - Returns supported menu
- `createOrder()` - Validates, calculates, generates order ID, saves order
- `getOrderById()` - Retrieves order by MongoDB ObjectId
- `generateOrderId()` - Atomic sequential ID generation using counters collection

#### utils/billing.js
**Functions:**
- `validateOrder()` - Validates student name, item IDs, quantities
- `calculateBill()` - Calculates amounts using backend prices and integer paise
- `getMenu()` - Returns menu array

**Constants:**
- `MENU` - Fixed menu prices
- `GST_RATE` - 5%

### Frontend Files

#### public/index.html
Order input page with:
- Student name input
- Dynamic food item list with quantity inputs
- Generate Bill button

#### public/bill.html
Bill output page with:
- Order ID and student name
- Itemized bill
- Subtotal, GST, Total
- Success message
- New Order link

#### public/js/order.js
**Functions:**
- `loadMenu()` - Fetches menu from API
- `displayMenu()` - Renders food items with quantity inputs
- `collectOrderData()` - Collects form data
- `validateForm()` - Frontend validation
- `submitOrder()` - Sends order to API, redirects on success
- `showMessage()` - Displays alerts

#### public/js/bill.js
**Functions:**
- `getOrderIdFromURL()` - Extracts ID from query string
- `fetchOrder()` - Retrieves order from API
- `renderBill()` - Displays bill details
- `formatCurrency()` - Formats amounts as ₹X.XX
- `showError()` - Displays error messages

#### public/css/styles.css
Responsive styling for:
- Form layout
- Food items and quantity inputs
- Bill display
- Buttons and alerts
- Mobile responsiveness

## Application Workflow

1. User opens `http://localhost:3000/`
2. Frontend loads menu from `/api/menu`
3. User enters name and selects quantities
4. Frontend validates input
5. User clicks "Generate Bill"
6. Frontend sends POST request to `/api/orders`
7. Backend validates all inputs
8. Backend calculates bill using authoritative prices
9. Backend generates unique order ID atomically
10. Backend saves order to MongoDB
11. Backend returns order ID
12. Frontend redirects to `/bill?id=<MongoDB_ObjectId>`
13. Bill page fetches order from `/api/orders/:id`
14. Bill page displays complete order details
15. User can click "New Order" to return to home

## API Documentation

### GET /api/menu
**Response** (200 OK):
```json
{
  "success": true,
  "data": [
    {"itemId": "biryani", "name": "Veg biryani", "price": 120},
    {"itemId": "dosa", "name": "Masala dosa", "price": 60},
    {"itemId": "tea", "name": "Tea", "price": 15}
  ]
}
```

### POST /api/orders
**Request:**
```json
{
  "studentName": "Ravi Kumar",
  "items": [
    {"itemId": "biryani", "quantity": 2},
    {"itemId": "tea", "quantity": 1}
  ]
}
```

**Response** (201 Created):
```json
{
  "success": true,
  "message": "Order created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "orderId": "ORD-1001"
  }
}
```

**Response** (400 Bad Request):
```json
{
  "success": false,
  "message": "Student name is required"
}
```

**Response** (500 Internal Server Error):
```json
{
  "success": false,
  "message": "Failed to create order"
}
```

### GET /api/orders/:id
**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "orderId": "ORD-1001",
    "studentName": "Ravi Kumar",
    "items": [
      {
        "itemId": "biryani",
        "name": "Veg biryani",
        "unitPrice": 120,
        "quantity": 2,
        "amount": 240
      },
      {
        "itemId": "tea",
        "name": "Tea",
        "unitPrice": 15,
        "quantity": 1,
        "amount": 15
      }
    ],
    "subtotal": 255,
    "gstRate": 5,
    "gstAmount": 12.75,
    "total": 267.75,
    "createdAt": "2026-12-16T10:00:00.000Z"
  }
}
```

**Response** (400 Bad Request):
```json
{
  "success": false,
  "message": "Invalid order ID format"
}
```

**Response** (404 Not Found):
```json
{
  "success": false,
  "message": "Order not found"
}
```

## MongoDB Configuration

### Database Name
```
CanteenBillingSystem
```

### Collections

#### orders
Stores completed orders.

**Document Structure:**
```json
{
  "_id": ObjectId("507f1f77bcf86cd799439011"),
  "orderId": "ORD-1001",
  "studentName": "Ravi Kumar",
  "items": [
    {
      "itemId": "biryani",
      "name": "Veg biryani",
      "unitPrice": 120,
      "quantity": 2,
      "amount": 240
    }
  ],
  "subtotal": 255,
  "gstRate": 5,
  "gstAmount": 12.75,
  "total": 267.75,
  "createdAt": ISODate("2026-12-16T10:00:00.000Z")
}
```

**Field Types:**
- `_id`: ObjectId (auto-generated)
- `orderId`: String (ORD-XXXX)
- `studentName`: String
- `items`: Array of objects
- `subtotal`: Number (2 decimals)
- `gstRate`: Number
- `gstAmount`: Number (2 decimals)
- `total`: Number (2 decimals)
- `createdAt`: Date

#### counters
Generates sequential order numbers.

**Document Structure:**
```json
{
  "_id": "orderId",
  "sequence": 1001
}
```

### Indexes
- `orders.orderId`: Unique index
- `counters._id`: Default unique index

## Environment Configuration

### .env (not committed to repository)
```env
PORT=3000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/
DB_NAME=canteen_billing_db
```

### .env.example (template)
```env
PORT=3000
MONGODB_URI=your_mongodb_atlas_connection_string_here
DB_NAME=canteen_billing_db
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB Atlas account
- npm

### Steps
1. **Clone or extract project**
   ```bash
   cd CanteenBillingSystem
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   - Copy `.env.example` to `.env`
   - Add your MongoDB Atlas connection URI
   ```bash
   cp .env.example .env
   ```
   - Edit `.env` with actual MongoDB URI

4. **Start server**
   ```bash
   npm start
   ```

5. **Access application**
   ```
   http://localhost:3000
   ```

## Validation Rules

### Student Name
- Required
- Cannot be empty string
- Whitespace trimmed

### Food Items
- At least one item must have quantity > 0
- All itemIds must be valid (biryani, dosa, tea)
- Quantities must be non-negative integers
- No fractional quantities allowed

### Price Verification
- Frontend cannot manipulate prices
- Backend uses authoritative menu prices
- Calculations use integer paise for precision

## Billing Calculation

### Formula
```
Item amount = Unit price × Quantity
Subtotal = Sum of item amounts
GST = Subtotal × 5 / 100
Total = Subtotal + GST
```

### Example
```
Veg biryani × 2 = ₹240.00
Tea × 1         = ₹15.00
─────────────────────────
Subtotal        = ₹255.00
GST (5%)        = ₹12.75
─────────────────────────
Total           = ₹267.75
```

## HTTP Status Codes

| Code | Meaning | Usage |
|------|---------|-------|
| 200 | OK | Successful GET request |
| 201 | Created | Order successfully created |
| 400 | Bad Request | Invalid input or malformed ObjectId |
| 404 | Not Found | Order does not exist |
| 500 | Internal Server Error | Database or server failure |

## Manual Test Cases

### Test Case 1: Valid Order
**Input:** Ravi Kumar, 2 biryanis, 1 tea  
**Expected:** 201 Created, Order ID generated, Bill displays ₹267.75

### Test Case 2: Empty Student Name
**Input:** Empty name, any quantities  
**Expected:** 400 Bad Request, "Student name is required"

### Test Case 3: No Items Selected
**Input:** Valid name, all quantities = 0  
**Expected:** 400 Bad Request, validation failure

### Test Case 4: Negative Quantity
**Input:** Valid name, quantity = -1  
**Expected:** 400 Bad Request, validation failure

### Test Case 5: Fractional Quantity
**Input:** Valid name, quantity = 1.5  
**Expected:** 400 Bad Request, validation failure

### Test Case 6: Invalid Item ID
**Input:** Valid name, itemId = "invalid"  
**Expected:** 400 Bad Request, "Invalid itemId"

### Test Case 7: Price Manipulation
**Action:** Modify frontend price, submit order  
**Expected:** Backend uses authoritative price, correct total

### Test Case 8: Refresh Bill Page
**Action:** Load bill page, press F5  
**Expected:** Existing order retrieved, no duplicate

### Test Case 9: Invalid ObjectId
**Input:** /api/orders/invalid  
**Expected:** 400 Bad Request, "Invalid order ID format"

### Test Case 10: Nonexistent Order
**Input:** /api/orders/507f1f77bcf86cd799439011 (valid but doesn't exist)  
**Expected:** 404 Not Found, "Order not found"

### Test Case 11: Database Unavailable
**Action:** Stop MongoDB or use wrong URI  
**Expected:** Server fails to start with clear error message

## Known Assumptions & Limitations

### Assumptions
1. MongoDB Atlas URI will be provided separately
2. Network connectivity is available
3. Browser supports ES6+ and Fetch API
4. Users will not attempt SQL injection (using NoSQL)

### Limitations
1. No authentication or user sessions
2. No order history or search functionality
3. No edit or delete operations
4. No payment gateway integration
5. Menu is hardcoded (no admin panel to modify)
6. Single canteen (no multi-location support)
7. No print receipt functionality
8. Database connection URI must be manually configured

### Not Implemented
- Order cancellation
- Previous orders list
- Admin dashboard
- Real-time order tracking
- Email notifications
- Advanced reporting

## Security Considerations
1. Environment variables for credentials
2. Input validation on both frontend and backend
3. No SQL injection risk (using MongoDB native driver)
4. ObjectId validation before queries
5. Safe DOM manipulation (textContent, not innerHTML)
6. No credentials in frontend code

## Project Status
✅ All core features implemented  
✅ MongoDB integration complete  
✅ Validation working  
✅ Error handling implemented  
✅ Responsive UI complete  
⏳ Database testing pending MongoDB URI

## Support
For issues or questions, refer to the code comments and this documentation.
