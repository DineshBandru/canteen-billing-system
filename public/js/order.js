let menu = [];
let submitting = false;

/**
 * Retrieves menu items and displays quantity inputs
 */
async function loadMenu() {
  try {
    const response = await fetch('/api/menu');
    const data = await response.json();

    if (data.success && data.data) {
      menu = data.data;
      displayMenu();
    } else {
      showMessage('Failed to load menu', 'danger');
    }
  } catch (error) {
    showMessage('Failed to load menu. Please refresh the page.', 'danger');
    console.error('Error loading menu:', error);
  }
}

/**
 * Displays menu items with quantity inputs
 */
function displayMenu() {
  const container = document.getElementById('foodItems');
  container.innerHTML = '';

  menu.forEach(item => {
    const foodItem = document.createElement('div');
    foodItem.className = 'food-item';
    
    const foodInfo = document.createElement('div');
    foodInfo.className = 'food-info';
    
    const foodName = document.createElement('div');
    foodName.className = 'food-name';
    foodName.textContent = item.name;
    
    const foodPrice = document.createElement('div');
    foodPrice.className = 'food-price';
    foodPrice.textContent = `₹${item.price}`;
    
    foodInfo.appendChild(foodName);
    foodInfo.appendChild(foodPrice);
    
    const quantityInput = document.createElement('input');
    quantityInput.type = 'number';
    quantityInput.className = 'quantity-input';
    quantityInput.id = `qty-${item.itemId}`;
    quantityInput.min = '0';
    quantityInput.step = '1';
    quantityInput.value = '0';
    quantityInput.placeholder = '0';
    quantityInput.setAttribute('aria-label', `${item.name} quantity`);
    
    foodItem.appendChild(foodInfo);
    foodItem.appendChild(quantityInput);
    
    container.appendChild(foodItem);
  });
}

/**
 * Collects the student name and selected quantities
 */
function collectOrderData() {
  const studentName = document.getElementById('studentName').value.trim();
  const items = [];

  menu.forEach(menuItem => {
    const input = document.getElementById(`qty-${menuItem.itemId}`);
    const rawValue = input.value.trim();
    const quantity = rawValue === '' ? 0 : Number(rawValue);

    items.push({
      itemId: menuItem.itemId,
      quantity
    });
  });

  return { studentName, items };
}

/**
 * Performs basic frontend input validation
 */
function validateForm(orderData) {
  const errors = [];

  if (!orderData.studentName || orderData.studentName.length === 0) {
    errors.push('Please enter your name');
  }

  // Validate integer and non-negative quantities before checking for at least one item
  let hasInvalidQuantity = false;
  for (const item of orderData.items) {
    if (!Number.isInteger(item.quantity)) {
      errors.push('Quantity must be a whole number');
      hasInvalidQuantity = true;
      break;
    }
    if (item.quantity < 0) {
      errors.push('Quantity cannot be negative');
      hasInvalidQuantity = true;
      break;
    }
  }

  const hasItems = orderData.items.some(item => item.quantity > 0);
  if (!hasInvalidQuantity && !hasItems) {
    errors.push('Please select at least one food item');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Sends the order through Fetch API and redirects after success
 */
async function submitOrder(event) {
  event.preventDefault();

  if (submitting) return;

  const orderData = collectOrderData();
  const validation = validateForm(orderData);

  if (!validation.isValid) {
    showMessage(validation.errors.join(', '), 'danger');
    return;
  }

  try {
    submitting = true;
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Processing...';

    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(orderData)
    });

    const data = await response.json();

    if (response.ok && data.success) {
      // Redirect to bill page
      window.location.href = `/bill?id=${data.data._id}`;
    } else {
      showMessage(data.message || 'Failed to create order', 'danger');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Generate Bill';
      submitting = false;
    }

  } catch (error) {
    showMessage('Failed to submit order. Please try again.', 'danger');
    console.error('Error submitting order:', error);
    
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = false;
    submitBtn.textContent = 'Generate Bill';
    submitting = false;
  }
}

/**
 * Displays validation or server error messages
 */
function showMessage(message, type) {
  const container = document.getElementById('messageContainer');
  container.innerHTML = '';

  const alert = document.createElement('div');
  alert.className = `alert alert-${type}`;
  alert.textContent = message;

  container.appendChild(alert);

  // Auto-hide after 5 seconds
  setTimeout(() => {
    alert.remove();
  }, 5000);
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadMenu();
  document.getElementById('orderForm').addEventListener('submit', submitOrder);
});
