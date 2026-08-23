const fs = require('fs');
const path = require('path');
const { MongoMemoryServer } = require('mongodb-memory-server');

const MONGO_URI_FILE = path.join(__dirname, '..', '.mongo-uri');

(async () => {
  const mongoServer = await MongoMemoryServer.create({ instance: { dbName: 'last-mile-delivery' } });
  const uri = mongoServer.getUri();
  fs.writeFileSync(MONGO_URI_FILE, uri, 'utf8');
  console.log(`MongoMemoryServer started at ${uri}`);
  setInterval(() => {}, 60 * 1000);
})();
