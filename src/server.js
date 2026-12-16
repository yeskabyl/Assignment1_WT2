const http = require('http');
const { PORT } = require('./config');
const { route } = require('./router');
const { ensureDataFile } = require('./storage');
const { HttpError, sendError } = require('./utils');

function logRequest(req, res) {
  const startedAt = new Date();
  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const ms = Math.round(Number(process.hrtime.bigint() - start) / 1e6);
    console.log(
      `[${startedAt.toISOString()}] ${req.method} ${req.url} ${res.statusCode} - ${ms}ms`,
    );
  });
}

function handleError(err, res) {
  if (res.headersSent) {
    res.destroy();
    return;
  }

  if (err instanceof HttpError) {
    sendError(res, err.status, err.message, err.details, err.headers);
    return;
  }

  console.error(err);
  sendError(res, 500, 'Internal server error');
}

const server = http.createServer(async (req, res) => {
  logRequest(req, res);
  try {
    await route(req, res);
  } catch (err) {
    handleError(err, res);
  }
});

server.on('clientError', (err, socket) => {
  if (socket.writable) {
    socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n');
  } else {
    socket.destroy();
  }
});

async function start() {
  await ensureDataFile();
  server.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exitCode = 1;
});
