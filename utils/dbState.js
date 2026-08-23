const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { MongoMemoryServer } = require('mongodb-memory-server');

const MONGO_URI_FILE = path.join(__dirname, '..', '.mongo-uri');

function readSavedMongoUri() {
  if (!fs.existsSync(MONGO_URI_FILE)) {
    return null;
  }

  const saved = fs.readFileSync(MONGO_URI_FILE, 'utf8').trim();
  return saved || null;
}

function saveMongoUri(uri) {
  fs.writeFileSync(MONGO_URI_FILE, uri, 'utf8');
}

async function resolveMongoUri() {
  if (process.env.MONGO_URI) {
    return process.env.MONGO_URI;
  }

  const savedUri = readSavedMongoUri();
  if (savedUri) {
    return savedUri;
  }

  const child = spawn(process.execPath, ['scripts/start-memory-db.js'], {
    cwd: path.join(__dirname, '..'),
    detached: true,
    stdio: 'ignore',
  });
  child.unref();

  for (let attempt = 0; attempt < 40; attempt += 1) {
    const uri = readSavedMongoUri();
    if (uri) {
      return uri;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  const mongoServer = await MongoMemoryServer.create({ instance: { dbName: 'last-mile-delivery' } });
  const uri = mongoServer.getUri();
  saveMongoUri(uri);
  return uri;
}

module.exports = { resolveMongoUri, readSavedMongoUri, saveMongoUri };
