import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Load environment variables
const envConfig = dotenv.config({ path: '.env' });

if (envConfig.error) {
  console.error('Error loading .env file:', envConfig.error);
}

export async function connectDBIfConfigured() {
  const uri = process.env.MONGO_URI;
  
  if (!uri) {
    console.log('⚠️  MongoDB URI not configured - app will work in demo mode'.yellow);
    console.log('💡 To enable full features, set MONGO_URI in .env file'.cyan);
    return;
  }

  try {
    console.log(`🔄 Attempting to connect to MongoDB...`.cyan);
    const conn = await mongoose.connect(uri);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`.green.bold);
    console.log(`📊 Database: ${conn.connection.name}`.green);
  } catch (err) {
    console.error(`⚠️  MongoDB connection failed: ${err.message}`.yellow);
    console.log('📱 App will continue in demo mode without database'.cyan);
    // Don't exit - continue without database
  }
}

// Handle MongoDB connection events
mongoose.connection.on('connected', () => {
  console.log('Mongoose connected to DB'.green.bold);});

mongoose.connection.on('error', (err) => {
  console.error(`Mongoose connection error: ${err.message}`.red.bold);});

mongoose.connection.on('disconnected', () => {
  console.log('Mongoose disconnected'.yellow.bold);});

// Handle application termination
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('Mongoose connection closed through app termination'.yellow.bold);
  process.exit(0);
});
