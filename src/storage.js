const fs = require('fs/promises');
const path = require('path');
const { RESOURCE } = require('./config');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, `${RESOURCE.name}.json`);

async function ensureDataFile() {
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DATA_FILE, '[]\n', 'utf8');
  }
}

async function readAll() {
  await ensureDataFile();
  const text = await fs.readFile(DATA_FILE, 'utf8');
  const records = JSON.parse(text);
  if (!Array.isArray(records)) {
    throw new Error(`${DATA_FILE} must contain a JSON array`);
  }
  return records;
}

async function writeAll(records) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(records, null, 2) + '\n', 'utf8');
}

let queue = Promise.resolve();

function runExclusive(task) {
  const result = queue.then(task);
  queue = result.catch(() => {});
  return result;
}

module.exports = { ensureDataFile, readAll, writeAll, runExclusive };
