const test = require('node:test');
const assert = require('node:assert/strict');
const { validateOrder, calculateBill, getMenu } = require('../utils/billing');

test('getMenu returns fixed menu items with prices', () => {
  const menu = getMenu();
  assert.equal(menu.length, 3);
  assert.deepEqual(menu.map((m) => m.itemId), ['biryani', 'dosa', 'tea']);
});

test('validateOrder accepts valid order with positive and zero quantities', () => {
  const result = validateOrder('  Aarav  ', [
    { itemId: 'biryani', quantity: 2 },
    { itemId: 'dosa', quantity: 0 },
    { itemId: 'tea', quantity: 1 }
  ]);
  assert.equal(result.isValid, true);
  assert.deepEqual(result.errors, []);
});

test('validateOrder rejects missing or blank student name', () => {
  assert.equal(validateOrder('', [{ itemId: 'tea', quantity: 1 }]).isValid, false);
  assert.equal(validateOrder('   ', [{ itemId: 'tea', quantity: 1 }]).isValid, false);
  assert.equal(validateOrder(null, [{ itemId: 'tea', quantity: 1 }]).isValid, false);
});

test('validateOrder safely rejects null/non-object items without throwing', () => {
  const result = validateOrder('Aarav', [null, undefined, 'tea', []]);
  assert.equal(result.isValid, false);
  assert.ok(result.errors.some((e) => e.includes('must be an object')));
});

test('validateOrder rejects prototype keys and unknown itemIds', () => {
  const protoResult = validateOrder('Aarav', [{ itemId: 'toString', quantity: 1 }]);
  assert.equal(protoResult.isValid, false);
  assert.ok(protoResult.errors.some((e) => e.includes('Invalid itemId')));

  const unknownResult = validateOrder('Aarav', [{ itemId: 'pizza', quantity: 1 }]);
  assert.equal(unknownResult.isValid, false);
});

test('validateOrder rejects duplicate itemIds', () => {
  const result = validateOrder('Aarav', [
    { itemId: 'tea', quantity: 1 },
    { itemId: 'tea', quantity: 2 }
  ]);
  assert.equal(result.isValid, false);
  assert.ok(result.errors.some((e) => e.includes('Duplicate itemId')));
});

test('validateOrder rejects negative, decimal, or all-zero quantities', () => {
  assert.equal(validateOrder('Aarav', [{ itemId: 'tea', quantity: -1 }]).isValid, false);
  assert.equal(validateOrder('Aarav', [{ itemId: 'tea', quantity: 1.5 }]).isValid, false);
  assert.equal(validateOrder('Aarav', [{ itemId: 'tea', quantity: 0 }]).isValid, false);
});

test('calculateBill computes accurate paise-based totals and skips zero items', () => {
  const bill = calculateBill([
    { itemId: 'biryani', quantity: 2 },
    { itemId: 'dosa', quantity: 0 },
    { itemId: 'tea', quantity: 1 }
  ]);

  assert.equal(bill.items.length, 2);
  assert.equal(bill.subtotal, 255);
  assert.equal(bill.gstRate, 5);
  assert.equal(bill.gstAmount, 12.75);
  assert.equal(bill.total, 267.75);
});
