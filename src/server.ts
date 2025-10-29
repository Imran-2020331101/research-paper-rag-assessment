import app from './app.js';
import config from './config/index.js';

const PORT = config.PORT;

// Start server
const server = app.listen(PORT, () => {
  console.log(`Research Paper RAG Service running on port ${PORT}`);
});

// Basic error handling
server.on('error', (error: any) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use`);
    process.exit(1);
  }
  throw error;
});

export default app;
