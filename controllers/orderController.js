const { getDB, ObjectId } = require('../config/db');
const { validateOrder, calculateBill, getMenu } = require('../utils/billing');

/**
 * Returns the supported menu
 */
function getMenuItems(req, res) {
  try {
    const menu = getMenu();
    res.status(200).json({
      success: true,
      data: menu
    });
  } catch (error) {
    console.error('Error fetching menu:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch menu'
    });
  }
}

/**
 * Generates a unique sequential order identifier using the counters collection
 */
async function generateOrderId() {
  const db = getDB();
  const countersCollection = db.collection('counters');

  // Atomically reserve the next order number
  const result = await countersCollection.findOneAndUpdate(
    { _id: 'orderId' },
    { $inc: { sequence: 1 } },
    { returnDocument: 'after' }
  );

  if (!result) {
    throw new Error('Failed to generate order ID');
  }

  return `ORD-${result.sequence}`;
}

/**
 * Validates input, calculates the bill, generates an order number and inserts the order
 */
async function createOrder(req, res) {
  try {
    const { studentName, items } = req.body && typeof req.body === 'object' ? req.body : {};

    // Validate input
    const validation = validateOrder(studentName, items);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: validation.errors.join(', ')
      });
    }

    // Calculate bill using backend prices
    const bill = calculateBill(items);

    // Generate unique order ID
    const orderId = await generateOrderId();

    // Create order document
    const order = {
      orderId,
      studentName: studentName.trim(),
      items: bill.items,
      subtotal: bill.subtotal,
      gstRate: bill.gstRate,
      gstAmount: bill.gstAmount,
      total: bill.total,
      createdAt: new Date()
    };

    // Insert order
    const db = getDB();
    const ordersCollection = db.collection('orders');
    const result = await ordersCollection.insertOne(order);

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: {
        _id: result.insertedId.toString(),
        orderId: order.orderId
      }
    });

  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create order'
    });
  }
}

/**
 * Validates ObjectId and retrieves the corresponding order
 */
async function getOrderById(req, res) {
  try {
    const { id } = req.params;

    // Validate ObjectId (24-char hex string)
    if (!/^[0-9a-fA-F]{24}$/.test(id) || !ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID format'
      });
    }

    // Retrieve order
    const db = getDB();
    const ordersCollection = db.collection('orders');
    const order = await ordersCollection.findOne({ _id: new ObjectId(id) });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.status(200).json({
      success: true,
      data: order
    });

  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch order'
    });
  }
}

module.exports = {
  getMenuItems,
  createOrder,
  getOrderById
};
