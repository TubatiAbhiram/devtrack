import { MongoMemoryServer } from 'mongodb-memory-server-core';

// The library gives up after 10 seconds by default, which a slow computer can exceed.
export const startMongo = () => MongoMemoryServer.create({ instance: { launchTimeout: 50_000 } });
