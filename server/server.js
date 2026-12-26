import app from './app.js';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';

try {
  await connectDatabase(env.mongoUri);
  console.log('MongoDB connected');
} catch (error) {
  console.error(`Could not connect to MongoDB: ${error.message}`);
  process.exit(1);
}

// Express 5 passes listen errors, such as a port already in use, to this callback.
app.listen(env.port, env.host, (error) => {
  if (error) {
    console.error(`Could not start the server: ${error.message}`);
    process.exit(1);
  }
  console.log(`DevTrack API listening on http://${env.host}:${env.port}`);
});
