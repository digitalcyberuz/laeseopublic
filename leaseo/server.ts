import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { authenticate, authorize } from './middleware';
import * as controllers from './controllers';

// Local fallback for Role as it is not exported from @prisma/client
export enum Role {
  ADMIN = 'ADMIN',
  LESSOR = 'LESSOR',
}

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors({
  origin: true,
  credentials: true
}) as any);
app.use(express.json() as any);

// Request logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// --- API ROUTES ---
app.post('/api/auth/login', controllers.login);

// Authenticated routes
app.use('/api', authenticate as any);
app.post('/api/auth/change-password', controllers.changePassword);

// Admin routes
const adminOnly = authorize([Role.ADMIN]);
app.post('/api/admin/lessors', adminOnly as any, controllers.createLessor);
app.patch('/api/admin/lessors/:id/status', adminOnly as any, controllers.toggleLessorStatus);
app.get('/api/admin/revenue-summary', adminOnly as any, controllers.getRevenueSummary);

// Lessor routes
const lessorOnly = authorize([Role.LESSOR]);
app.get('/api/devices', lessorOnly as any, controllers.getDevices);
app.post('/api/devices', lessorOnly as any, controllers.createDevice);
app.post('/api/clients', lessorOnly as any, controllers.createClient);
app.post('/api/rentals/start', lessorOnly as any, controllers.startRental);
app.post('/api/rentals/:id/end', lessorOnly as any, controllers.endRental);

// --- STATIC FILES (Production) ---
if (process.env.NODE_ENV === 'production') {
  const distPath = path.join(__dirname, 'dist');
  app.use(express.static(distPath) as any);
  
  // Handle SPA routing: serve index.html for all non-API routes
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(distPath, 'index.html'));
    }
  });
}

const PORT = Number(process.env.PORT) || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 Leaseo Unified Server running on http://0.0.0.0:${PORT}`);
  console.log(`👉 Environment: ${process.env.NODE_ENV || 'development'}`);
});