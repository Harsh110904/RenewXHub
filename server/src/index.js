import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import morgan from 'morgan';
import colors from 'colors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';
import xss from 'xss-clean';
import hpp from 'hpp';

// Import routes
import healthRoutes from './routes/health.js';
import authRoutes from './routes/auth.js';
import carbonRoutes from './routes/carbon.js';
import renewableRoutes from './routes/renewables.js';
import userRoutes from './routes/users.js';
import adminRoutes from './routes/admin.js';

// Import middleware
import errorHandler from './middleware/error.js';
import { connectDBIfConfigured } from './config/db.js';
import { startAllCronJobs } from './services/cronJobs.js';

// Load env vars
const envConfig = dotenv.config({ path: '.env' });

if (envConfig.error) {
  console.error('Error loading .env file:', envConfig.error);
}

// Initialize express
const app = express();

// Log environment info
console.log('Environment:', process.env.NODE_ENV || 'development');
console.log('MongoDB URI:', process.env.MONGO_URI ? '***set***' : 'not set');

// Set security headers
app.use(helmet());

// Enable CORS
app.use(cors());

// Body parser
app.use(express.json({ limit: '10kb' }));

// Data sanitization against NoSQL query injection
app.use(mongoSanitize());

// Data sanitization against XSS
app.use(xss());

// Prevent parameter pollution
app.use(hpp({
  whitelist: [
    'duration',
    'ratingsQuantity',
    'ratingsAverage',
    'maxGroupSize',
    'difficulty',
    'price'
  ]
}));

// Rate limiting - More generous limits for development
const limiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 500, // limit each IP to 500 requests per windowMs (increased for development)
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again in a few minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', limiter);

// Dev logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Set static folder
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, 'public')));

// Mount routers
app.use('/api/v1/health', healthRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/carbon', carbonRoutes);
app.use('/api/v1/renewables', renewableRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/admin', adminRoutes);

// Error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Connect to database and start server
connectDBIfConfigured().then(() => {
  const server = app.listen(
    PORT,
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`.yellow.bold)
  );

  // Start cron jobs for renewable data updates
  startAllCronJobs();

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (err, promise) => {
    console.log(`Error: ${err.message}`.red);
    // Close server & exit process
    server.close(() => process.exit(1));
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.log(`Error: ${err.message}`.red);
  process.exit(1);
});
