const { RESOURCE } = require('./config');
const { HttpError } = require('./utils');
const handlers = require('./handlers');

const routes = [
  {
    pattern: '/',
    methods: { GET: handlers.getInfo },
  },
  {
    pattern: RESOURCE.basePath,
    methods: { GET: handlers.listProducts, POST: handlers.createProduct },
  },
  {
    pattern: `${RESOURCE.basePath}/:id`,
    methods: {
      GET: handlers.getProduct,
      PUT: handlers.replaceProduct,
      PATCH: handlers.updateProduct,
      DELETE: handlers.deleteProduct,
    },
  },
];

function splitPath(pathname) {
  return pathname.split('/').filter((segment) => segment !== '');
}

function matchPath(pattern, pathname) {
  const patternParts = splitPath(pattern);
  const pathParts = splitPath(pathname);
  if (patternParts.length !== pathParts.length) {
    return null;
  }

  const params = {};
  for (let i = 0; i < patternParts.length; i++) {
    if (patternParts[i].startsWith(':')) {
      params[patternParts[i].slice(1)] = pathParts[i];
    } else if (patternParts[i] !== pathParts[i]) {
      return null;
    }
  }
  return params;
}

async function route(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  for (const { pattern, methods } of routes) {
    const params = matchPath(pattern, url.pathname);
    if (!params) {
      continue;
    }

    const handler = methods[req.method];
    if (!handler) {
      const allowed = Object.keys(methods).join(', ');
      throw new HttpError(405, `Method ${req.method} not allowed`, undefined, {
        Allow: allowed,
      });
    }

    await handler({ req, res, params, query: url.searchParams });
    return;
  }

  throw new HttpError(404, `Route ${url.pathname} not found`);
}

module.exports = { route };
