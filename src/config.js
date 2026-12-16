const PORT = Number(process.env.PORT) || 3000;

const STUDENT = {
  fullName: 'YOUR FULL NAME',
  group: 'YOUR GROUP',
  variant: 4,
};

const RESOURCE = {
  name: 'products',
  basePath: '/api/products',
};

module.exports = { PORT, STUDENT, RESOURCE };
