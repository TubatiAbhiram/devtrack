import { MongoMemoryServer } from 'mongodb-memory-server-core';

// Runs once before all tests and has no time limit, unlike the tests themselves. The first run
// downloads MongoDB here, and later runs reuse it.
export default async function prepareMongo() {
  const mongo = await MongoMemoryServer.create();
  await mongo.stop();
}
