const FIELDS = ['name', 'category', 'price', 'inStock'];
const REQUIRED_FIELDS = ['name', 'category', 'price'];

const RULES = {
  name: (value) =>
    typeof value === 'string' && value.trim() !== '' ? null : 'name must be a non-empty string',
  category: (value) =>
    typeof value === 'string' && value.trim() !== ''
      ? null
      : 'category must be a non-empty string',
  price: (value) =>
    typeof value === 'number' && Number.isFinite(value) && value >= 0
      ? null
      : 'price must be a number greater than or equal to 0',
  inStock: (value) => (typeof value === 'boolean' ? null : 'inStock must be a boolean'),
};

function validateProduct(body, { partial = false } = {}) {
  const errors = [];

  if (partial && !FIELDS.some((field) => field in body)) {
    errors.push(`at least one of these fields is required: ${FIELDS.join(', ')}`);
    return errors;
  }

  for (const field of FIELDS) {
    if (!(field in body)) {
      if (!partial && REQUIRED_FIELDS.includes(field)) {
        errors.push(`${field} is required`);
      }
      continue;
    }
    const error = RULES[field](body[field]);
    if (error) {
      errors.push(error);
    }
  }

  return errors;
}

function pickProductFields(body) {
  const fields = {};
  for (const field of FIELDS) {
    if (field in body) {
      const value = body[field];
      fields[field] = typeof value === 'string' ? value.trim() : value;
    }
  }
  return fields;
}

module.exports = { validateProduct, pickProductFields };
