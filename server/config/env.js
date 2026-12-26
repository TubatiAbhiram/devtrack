export const env = {
  // There is no login, so only accept connections from this computer unless told otherwise.
  host: process.env.HOST || '127.0.0.1',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI,
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
};
