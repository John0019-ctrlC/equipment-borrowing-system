const { validateBorrow } = require('../lib/validation');

const item = { available: 3, maxDays: 7 };
const form = { dateNeeded: '2027-01-01', returnDate: '2027-01-05', purpose: 'class activity', agree: 'on', quantity: '1' };
const check = (changes) => validateBorrow({ ...form, ...changes }, item);

describe('validateBorrow', () => {
  it('accepts a valid request', () => {
    expect(check({}).valid).toBe(true);
  });

  it.each([
    ['0 (below minimum)', false, '0'],
    ['1 (exact minimum)', true, '1'],
    ['3 (exact available)', true, '3'],
    ['4 (above available)', false, '4'],
  ])('quantity %s -> valid: %s', (label, expected, quantity) => {
    expect(check({ quantity }).valid).toBe(expected);
  });

  it.each([
    ['same day', true, '2027-01-01'],
    ['7 days (exact maximum)', true, '2027-01-08'],
    ['8 days (above maximum)', false, '2027-01-09'],
    ['before the date needed', false, '2026-12-31'],
  ])('return date %s -> valid: %s', (label, expected, returnDate) => {
    expect(check({ returnDate }).valid).toBe(expected);
  });

  it('rejects a decimal quantity', () => {
    expect(check({ quantity: '1.5' }).error).toBe('Enter a quantity from 1 to 3.');
  });

  it('rejects a purpose that is only spaces', () => {
    expect(check({ purpose: '   ' }).error).toBe('Please fill in: Purpose of borrowing.');
  });

  it('requires the rules to be acknowledged', () => {
    expect(check({ agree: undefined }).error).toBe('You must acknowledge the borrowing rules and regulations.');
  });

  it('handles a missing body without throwing', () => {
    expect(validateBorrow(undefined, item).valid).toBe(false);
  });
});
