const crypto = require('crypto');
const { STUDENT, RESOURCE } = require('./config');
const { readAll, writeAll, runExclusive } = require('./storage');
const { validateProduct, pickProductFields } = require('./validate');
const {
  HttpError,
  sendJson,
  sendNoContent,
  readBody,
  parseJsonObject,
  parseBody,
} = require('./utils');

const FILTER_FIELD = 'category';

function notFound() {
  return new HttpError(404, 'Product not found');
}

function assertValid(body, options) {
  const errors = validateProduct(body, options);
  if (errors.length > 0) {
    throw new HttpError(400, 'Validation failed', errors);
  }
}

function getInfo({ res }) {
  const base = RESOURCE.basePath;
  sendJson(res, 200, {
    data: {
      fullName: STUDENT.fullName,
      group: STUDENT.group,
      variant: STUDENT.variant,
      resource: RESOURCE.name,
      endpoints: [
        'GET /',
        `GET ${base}`,
        `GET ${base}?${FILTER_FIELD}=<value>`,
        `GET ${base}/:id`,
        `POST ${base}`,
        `PUT ${base}/:id`,
        `PATCH ${base}/:id`,
        `DELETE ${base}/:id`,
      ],
    },
  });
}

async function listProducts({ res, query }) {
  let products = await readAll();

  if (query.has(FILTER_FIELD)) {
    const wanted = query.get(FILTER_FIELD).trim().toLowerCase();
    products = products.filter(
      (product) => String(product[FILTER_FIELD]).toLowerCase() === wanted,
    );
  }

  sendJson(res, 200, { count: products.length, data: products });
}

async function getProduct({ res, params }) {
  const products = await readAll();
  const product = products.find((item) => item.id === params.id);
  if (!product) {
    throw notFound();
  }
  sendJson(res, 200, { data: product });
}

async function createProduct({ req, res }) {
  const body = await parseBody(req);
  assertValid(body);

  const now = new Date().toISOString();
  const product = {
    id: crypto.randomUUID(),
    ...pickProductFields(body),
    createdAt: now,
    updatedAt: now,
  };

  await runExclusive(async () => {
    const products = await readAll();
    products.push(product);
    await writeAll(products);
  });

  sendJson(res, 201, { data: product }, { Location: `${RESOURCE.basePath}/${product.id}` });
}

async function replaceProduct({ req, res, params }) {
  const rawBody = await readBody(req);

  const product = await runExclusive(async () => {
    const products = await readAll();
    const index = products.findIndex((item) => item.id === params.id);
    if (index === -1) {
      throw notFound();
    }

    const body = parseJsonObject(rawBody);
    assertValid(body);

    const existing = products[index];
    products[index] = {
      id: existing.id,
      ...pickProductFields(body),
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
    };
    await writeAll(products);
    return products[index];
  });

  sendJson(res, 200, { data: product });
}

async function updateProduct({ req, res, params }) {
  const rawBody = await readBody(req);

  const product = await runExclusive(async () => {
    const products = await readAll();
    const index = products.findIndex((item) => item.id === params.id);
    if (index === -1) {
      throw notFound();
    }

    const body = parseJsonObject(rawBody);
    assertValid(body, { partial: true });

    products[index] = {
      ...products[index],
      ...pickProductFields(body),
      updatedAt: new Date().toISOString(),
    };
    await writeAll(products);
    return products[index];
  });

  sendJson(res, 200, { data: product });
}

async function deleteProduct({ res, params }) {
  await runExclusive(async () => {
    const products = await readAll();
    const index = products.findIndex((item) => item.id === params.id);
    if (index === -1) {
      throw notFound();
    }
    products.splice(index, 1);
    await writeAll(products);
  });

  sendNoContent(res);
}

module.exports = {
  getInfo,
  listProducts,
  getProduct,
  createProduct,
  replaceProduct,
  updateProduct,
  deleteProduct,
};
