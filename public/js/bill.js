/**
 * Extracts the saved document ID from the query string
 */
function getOrderIdFromURL() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id');
}

/**
 * Retrieves the order from the backend
 */
async function fetchOrder(orderId) {
  try {
    const response = await fetch(`/api/orders/${orderId}`);
    const data = await response.json();

    if (response.ok && data.success) {
      return data.data;
    } else {
      throw new Error(data.message || 'Failed to fetch order');
    }
  } catch (error) {
    throw error;
  }
}

/**
 * Displays the retrieved bill details
 */
function renderBill(order) {
  const container = document.getElementById('billContainer');
  container.innerHTML = '';

  // Bill header
  const billHeader = document.createElement('div');
  billHeader.className = 'bill-header';

  const orderId = document.createElement('div');
  orderId.className = 'order-id';
  orderId.textContent = `Order: ${order.orderId}`;

  const studentName = document.createElement('div');
  studentName.className = 'student-name';
  studentName.textContent = order.studentName;

  billHeader.appendChild(orderId);
  billHeader.appendChild(studentName);

  // Bill items
  const billItems = document.createElement('div');
  billItems.className = 'bill-items';

  order.items.forEach(item => {
    const billItem = document.createElement('div');
    billItem.className = 'bill-item';

    const itemDesc = document.createElement('div');
    itemDesc.className = 'item-desc';
    itemDesc.textContent = `${item.name} × ${item.quantity}`;

    const itemAmount = document.createElement('div');
    itemAmount.className = 'item-amount';
    itemAmount.textContent = formatCurrency(item.amount);

    billItem.appendChild(itemDesc);
    billItem.appendChild(itemAmount);
    billItems.appendChild(billItem);
  });

  // Bill summary
  const billSummary = document.createElement('div');
  billSummary.className = 'bill-summary';

  const subtotalRow = document.createElement('div');
  subtotalRow.className = 'summary-row';
  subtotalRow.innerHTML = `
    <div class="summary-label">Subtotal</div>
    <div class="summary-value">${formatCurrency(order.subtotal)}</div>
  `;

  const gstRow = document.createElement('div');
  gstRow.className = 'summary-row';
  gstRow.innerHTML = `
    <div class="summary-label">GST (${order.gstRate}%)</div>
    <div class="summary-value">${formatCurrency(order.gstAmount)}</div>
  `;

  const totalRow = document.createElement('div');
  totalRow.className = 'summary-row total-row';
  totalRow.innerHTML = `
    <div class="summary-label">Total</div>
    <div class="summary-value">${formatCurrency(order.total)}</div>
  `;

  billSummary.appendChild(subtotalRow);
  billSummary.appendChild(gstRow);
  billSummary.appendChild(totalRow);

  // Success message
  const successMessage = document.createElement('div');
  successMessage.className = 'success-message';
  successMessage.textContent = 'Order saved successfully';

  // Append all sections
  container.appendChild(billHeader);
  container.appendChild(billItems);
  container.appendChild(billSummary);
  container.appendChild(successMessage);
}

/**
 * Formats monetary values with two decimal places
 */
function formatCurrency(amount) {
  return `₹${amount.toFixed(2)}`;
}

/**
 * Displays invalid ID, missing order or API errors
 */
function showError(message) {
  const container = document.getElementById('messageContainer');
  container.innerHTML = '';

  const alert = document.createElement('div');
  alert.className = 'alert alert-danger';
  alert.textContent = message;

  container.appendChild(alert);

  document.getElementById('billContainer').innerHTML = '';
  document.getElementById('newOrderBtn').style.display = 'block';
}

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  const orderId = getOrderIdFromURL();

  if (!orderId) {
    showError('No order ID provided');
    return;
  }

  try {
    const order = await fetchOrder(orderId);
    renderBill(order);
  } catch (error) {
    showError(error.message || 'Failed to load bill. Please try again.');
    console.error('Error loading bill:', error);
  }
});
