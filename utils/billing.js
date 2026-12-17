// Fixed menu with authoritative prices
const MENU = Object.freeze({
  biryani: { name: 'Veg biryani', price: 120 },
  dosa: { name: 'Masala dosa', price: 60 },
  tea: { name: 'Tea', price: 15 }
});

const GST_RATE = 5;

/**
 * Validates student name, item IDs and quantities
 */
function validateOrder(studentName, items) {
  const errors = [];

  // Validate student name
  if (!studentName || typeof studentName !== 'string' || studentName.trim().length === 0) {
    errors.push('Student name is required');
  }

  // Validate items array
  if (!Array.isArray(items) || items.length === 0) {
    errors.push('At least one food item must be selected');
  } else {
    let hasPositiveQuantity = false;
    const seenItemIds = new Set();

    items.forEach((item, index) => {
      // Check item is a plain object
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        errors.push(`Item ${index + 1}: must be an object`);
        return;
      }

      // Check itemId exists
      if (!item.itemId || typeof item.itemId !== 'string') {
        errors.push(`Item ${index + 1}: itemId is required`);
        return;
      }

      // Check itemId is valid (own property only to avoid prototype keys)
      if (!Object.hasOwn(MENU, item.itemId)) {
        errors.push(`Item ${index + 1}: Invalid itemId "${item.itemId}"`);
        return;
      }

      // Reject duplicate itemIds so orders have one entry per menu item
      if (seenItemIds.has(item.itemId)) {
        errors.push(`Item ${index + 1}: Duplicate itemId "${item.itemId}"`);
        return;
      }
      seenItemIds.add(item.itemId);

      // Check quantity
      if (typeof item.quantity !== 'number' || !Number.isInteger(item.quantity)) {
        errors.push(`Item ${index + 1}: Quantity must be an integer`);
        return;
      }

      if (item.quantity < 0) {
        errors.push(`Item ${index + 1}: Quantity cannot be negative`);
        return;
      }

      if (item.quantity > 0) {
        hasPositiveQuantity = true;
      }
    });

    if (!hasPositiveQuantity) {
      errors.push('At least one item must have a quantity greater than zero');
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Calculates item amounts, subtotal, GST and total using backend prices
 * Uses integer paise for calculations to avoid floating-point precision issues
 */
function calculateBill(items) {
  const billItems = [];
  let subtotalPaise = 0;

  items.forEach(item => {
    if (item && item.quantity > 0 && Object.hasOwn(MENU, item.itemId)) {
      const menuItem = MENU[item.itemId];
      const unitPricePaise = menuItem.price * 100;
      const amountPaise = unitPricePaise * item.quantity;
      
      billItems.push({
        itemId: item.itemId,
        name: menuItem.name,
        unitPrice: menuItem.price,
        quantity: item.quantity,
        amount: amountPaise / 100 // Convert back to rupees
      });

      subtotalPaise += amountPaise;
    }
  });

  const subtotal = subtotalPaise / 100;
  const gstAmountPaise = Math.round((subtotalPaise * GST_RATE) / 100);
  const gstAmount = gstAmountPaise / 100;
  const totalPaise = subtotalPaise + gstAmountPaise;
  const total = totalPaise / 100;

  return {
    items: billItems,
    subtotal: parseFloat(subtotal.toFixed(2)),
    gstRate: GST_RATE,
    gstAmount: parseFloat(gstAmount.toFixed(2)),
    total: parseFloat(total.toFixed(2))
  };
}

/**
 * Returns the menu
 */
function getMenu() {
  return Object.entries(MENU).map(([itemId, details]) => ({
    itemId,
    name: details.name,
    price: details.price
  }));
}

module.exports = {
  MENU,
  GST_RATE,
  validateOrder,
  calculateBill,
  getMenu
};
