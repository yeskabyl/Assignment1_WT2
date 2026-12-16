# Assignment 1 – Products API (pure Node.js)

A small JSON REST API for products, written with only the modules built into Node.js (`http`, `fs/promises`, `path`, `url`, `crypto`). It uses no Express and has no runtime dependencies. Products are saved in `data/products.json`.

| | |
|---|---|
| Full name | Merey Yeskabyl |
| Group | SE-2531 |
| Last digit of student ID | 4 |
| Variant | 4 – Products, `/api/products` |

## Resource

| Field | Type | Required | Rule |
|---|---|---|---|
| `name` | string | yes | non-empty |
| `category` | string | yes | non-empty, used for filtering |
| `price` | number | yes | ≥ 0 |
| `inStock` | boolean | no | `true` / `false` |
| `id`, `createdAt`, `updatedAt` | string | set by the server | values sent by the client are ignored |

## Install and run

Requires Node.js 22 or newer.

```bash
npm install      # nothing to download: there are no dependencies
npm start        # node src/server.js
npm run dev      # node --watch src/server.js, restarts on file changes
```

The server listens on `process.env.PORT`, or on port 3000 by default.

## Endpoints

| Method | Path | Success | Errors | Example |
|---|---|---|---|---|
| GET | `/` | 200 | — | `curl http://localhost:3000/` |
| GET | `/api/products` | 200 | — | `curl "http://localhost:3000/api/products?category=electronics"` |
| GET | `/api/products/:id` | 200 | 404 | `curl http://localhost:3000/api/products/2e7e2234-477c-4323-8ef0-b15d8ed22dbb` |
| POST | `/api/products` | 201 + `Location` | 400 | `curl -X POST http://localhost:3000/api/products -H "Content-Type: application/json" -d '{"name":"Desk Lamp","category":"Home","price":15.5,"inStock":true}'` |
| PUT | `/api/products/:id` | 200 | 400, 404 | `curl -X PUT http://localhost:3000/api/products/2e7e2234-477c-4323-8ef0-b15d8ed22dbb -H "Content-Type: application/json" -d '{"name":"Wireless Mouse","category":"Electronics","price":19.99,"inStock":true}'` |
| PATCH | `/api/products/:id` | 200 | 400, 404 | `curl -X PATCH http://localhost:3000/api/products/2e7e2234-477c-4323-8ef0-b15d8ed22dbb -H "Content-Type: application/json" -d '{"price":21}'` |
| DELETE | `/api/products/:id` | 204 | 404 | `curl -X DELETE http://localhost:3000/api/products/2e7e2234-477c-4323-8ef0-b15d8ed22dbb` |

The `category` filter is a case-insensitive exact match. An unknown path returns 404; a known path with an unsupported method returns 405 with an `Allow` header. An unexpected error returns 500 with a generic message.

On Windows `cmd.exe`, write the JSON body with escaped double quotes, for example `-d "{\"price\":21}"`.

### Response format

```json
{ "data": { "id": "...", "name": "...", "category": "...", "price": 0, "inStock": true, "createdAt": "...", "updatedAt": "..." } }
{ "count": 2, "data": [ ... ] }
{ "error": { "status": 400, "message": "Validation failed", "details": ["name is required"] } }
```

## Project structure

```
src/
  server.js    creates the HTTP server, request logger, top-level error handling
  router.js    parses the URL, matches method + path (including :id), 404 / 405
  handlers.js  one function per endpoint
  storage.js   readAll() / writeAll() on data/products.json with fs/promises
  validate.js  validation rules for the Products variant
  utils.js     sendJson(), sendError(), parseBody(), HttpError
  config.js    port, student details, resource name
data/products.json                           sample records
postman/assignment1.postman_collection.json  7 endpoint requests + 4 error cases
```

## Postman

Import `postman/assignment1.postman_collection.json` (Collection v2.1). The `baseUrl` variable defaults to `http://localhost:3000`. Run **Create product** first. It saves the new product's id in the `productId` variable, which the GET by id, PUT, PATCH and DELETE requests use.

## AI usage

I used Claude Code (Anthropic) as a tutor and debugging assistant while working on this assignment:

- **Concepts & architecture:** Asked for explanations of Node.js built-in modules (`http` request/response streams, `new URL()`, `fs/promises` async file operations) and best practices for splitting the codebase into separate modules (`router`, `handlers`, `storage`, `validate`, `utils`).
- **Debugging & edge cases:** Used it to troubleshoot routing edge cases (`404` vs `405` with the `Allow` header), malformed JSON body parsing, and validation differences between `PUT` and `PATCH`.
- **Testing & documentation:** Used it to verify endpoint behavior against edge cases and to proofread the wording of this README.

I wrote and integrated the modules, created the sample records and Postman requests, tested the endpoints locally, and reviewed every file so I can explain how the full request–response lifecycle works.
