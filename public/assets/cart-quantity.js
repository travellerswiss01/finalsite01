export const CART_QUANTITY_LIMIT = 250;

export function quantityBounds(variant, confirmedLimit = Infinity) {
  const rule = variant?.quantityRule;
  const minimum = Number.isInteger(rule?.minimum) && rule.minimum > 0 ? rule.minimum : 1;
  const step = Number.isInteger(rule?.increment) && rule.increment > 0 ? rule.increment : 1;
  const stock = Number.isInteger(variant?.quantityAvailable) && !variant.currentlyNotInStock
    ? Math.max(0, variant.quantityAvailable)
    : Infinity;
  const ruleLimit = Number.isInteger(rule?.maximum) ? rule.maximum : Infinity;
  const limit = variant?.availableForSale === false ? 0 : Math.min(CART_QUANTITY_LIMIT, stock, ruleLimit, confirmedLimit);
  return {minimum, maximum: Math.floor(limit / step) * step, step};
}

export function clampQuantity(quantity, {minimum, maximum, step}) {
  if (maximum < minimum) return null;
  return Math.min(maximum, Math.max(minimum, Math.floor(quantity / step) * step));
}

function cents(amount) {
  return Math.round(Number(amount || 0) * 100);
}

export function previewCart(cart, quantityFor) {
  let totalQuantity = 0;
  let subtotal = cents(cart?.cost?.subtotalAmount?.amount);
  const lines = new Map();
  for (const line of cart?.lines.nodes || []) {
    const quantity = quantityFor(line);
    const total = cents(line.cost.totalAmount.amount);
    const baseSubtotal = cents((line.cost.subtotalAmount || line.cost.totalAmount).amount);
    const nextSubtotal = Math.round(baseSubtotal * quantity / line.quantity);
    totalQuantity += quantity;
    subtotal += nextSubtotal - baseSubtotal;
    lines.set(line.id, {quantity, amount: Math.round(total * quantity / line.quantity) / 100});
  }
  return {lines, totalQuantity, amount: subtotal / 100};
}
