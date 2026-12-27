// Pure checks for the borrow form: no database, so it can be unit tested.
const { missing } = require('../services/validate');

function validateBorrow(body = {}, item = {}) {
  const fail = (error) => ({ valid: false, error });
  const gaps = missing(body, [['dateNeeded', 'Date needed'], ['returnDate', 'Expected date return'], ['purpose', 'Purpose of borrowing']]);
  if (gaps.length) return fail(`Please fill in: ${gaps.join(', ')}.`);
  if (!body.agree) return fail('You must acknowledge the borrowing rules and regulations.');
  const quantity = Number(body.quantity);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > item.available) {
    return fail(`Enter a quantity from 1 to ${item.available}.`);
  }
  if (body.returnDate < body.dateNeeded) return fail('Return date cannot be before the date needed.');
  const days = (new Date(body.returnDate) - new Date(body.dateNeeded)) / 86400000;
  if (days > item.maxDays) return fail(`This item can be borrowed for up to ${item.maxDays} days.`);
  return { valid: true, error: null, quantity };
}

module.exports = { validateBorrow };
