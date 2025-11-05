import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../../.env') });

// Import routes
import authRoutes from './routes/auth';
import clientRoutes from './routes/api/clients';
import complianceRoutes from './routes/api/compliances';
import complianceStatsRoutes from './routes/api/complianceStats';
import userRoutes from './routes/api/users';

// Import middleware
import { errorHandler } from './middleware/errorHandler';
import { logger } from './middleware/logger';

const app: Express = express();
const PORT = process.env.BACKEND_PORT || 4000;

// ============================================
// Security Middleware
// ============================================
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

app.use('/api/', limiter);

// ============================================
// CORS Configuration
// ============================================
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// ============================================
// Body Parser Middleware
// ============================================
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ============================================
// Logging Middleware
// ============================================
app.use(logger);

// ============================================
// Static Files
// ============================================
app.use('/uploads', express.static(path.join(__dirname, '../../uploads')));

// ============================================
// API Routes
// ============================================
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/compliances', complianceRoutes);
app.use('/api/complianceStats', complianceStatsRoutes);
app.use('/api/users', userRoutes);

// ============================================
// Error Handling
// ============================================
app.use(errorHandler);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Cannot ${req.method} ${req.path}`
  });
});

// ============================================
// Start Server
// ============================================
app.listen(PORT, () => {
  console.log(`
    ╔════════════════════════════════════════╗
    ║   Compliance Management System API     ║
    ║                                        ║
    ║   Server running on port ${PORT}        ║
    ║   Environment: ${process.env.NODE_ENV || 'development'}              ║
    ║                                        ║
    ║   Health check: http://localhost:${PORT}/health
    ╚════════════════════════════════════════╝
  `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received: closing HTTP server');
  process.exit(0);
});

export default app;
