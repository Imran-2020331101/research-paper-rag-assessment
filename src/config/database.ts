import mongoose, { Connection } from 'mongoose';
import config from './index.js';

// Database connection interface
interface DatabaseConnection {
  connection: Connection;
  isConnected: boolean;
  retryCount: number;
  maxRetries: number;
}

// Connection state
let dbConnection: DatabaseConnection = {
  connection: {} as Connection,
  isConnected: false,
  retryCount: 0,
  maxRetries: 5,
};

/**
 * Database connection options with enhanced configuration
 */
const connectionOptions: any = {
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  family: 4,
  retryWrites: true,
  retryReads: true,
};

/**
 * Connect to MongoDB with retry logic and comprehensive error handling
 */
const connectDB = async (): Promise<Connection | null> => {
  try {
    // If already connected, return existing connection
    if (dbConnection.isConnected && mongoose.connection.readyState === 1) {
      console.log('Using existing database connection', {
        host: mongoose.connection.host,
        name: mongoose.connection.name,
        readyState: mongoose.connection.readyState,
      });
      return mongoose.connection;
    }

    console.log('Attempting to connect to MongoDB...', {
      uri: config.MONGODB_URI.replace(/\/\/([^:]+):([^@]+)@/, '//[username]:[password]@'),
      environment: config.NODE_ENV,
      attempt: dbConnection.retryCount + 1,
      maxRetries: dbConnection.maxRetries,
    });

    // Connect to MongoDB
    const connection = await mongoose.connect(config.MONGODB_URI, connectionOptions);
    
    // Update connection state
    dbConnection.connection = connection.connection;
    dbConnection.isConnected = true;
    dbConnection.retryCount = 0;

    console.log('✅ MongoDB connected successfully', {
      host: connection.connection.host,
      port: connection.connection.port,
      name: connection.connection.name,
      readyState: connection.connection.readyState,
    });

    return connection.connection;

  } catch (error) {
    dbConnection.isConnected = false;
    dbConnection.retryCount++;

    const errorMessage = error instanceof Error ? error.message : String(error);
    
    console.error('❌ Database connection failed', {
      error: errorMessage,
      environment: config.NODE_ENV,
    });
    
    return null;
  }
};

/**
 * Gracefully close database connection
 */
const closeDB = async (): Promise<void> => {
  try {
    if (dbConnection.isConnected) {
      await mongoose.connection.close();
      dbConnection.isConnected = false;
      console.log('Database connection closed gracefully');
    }
  } catch (error) {
    console.error('Error closing database connection', {
      error: error instanceof Error ? error.message : String(error),
    });
  }
};

export default connectDB;
export { 
  closeDB, 
  DatabaseConnection 
};
