
import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const app = express();
const PORT = process.env.PORT || 5000;
const SECRET_KEY = process.env.SECRET_KEY || 'supersecret';

// Enable CORS for all origins
// Added cast to any to resolve middleware type mismatch
app.use(cors({ 
  origin: true, 
  credentials: true 
}) as any);

// Cast to any to avoid path params overload mismatch
app.use(express.json() as any);

// Request Logger Middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// --- Mock Database ---
interface Admin { id: string; email: string; password: string; }
interface Lessor { id: string; fullName: string; email: string; password: string; isActive: boolean; createdAt: Date; lastLogin?: Date; }
interface Device { id: string; name: string; brand: string; pricePerHour: number; pricePerDay: number; pricePerMonth: number; status: string; imageUrl: string; lessorId: string; }

const db = {
  admins: [] as Admin[],
  lessors: [] as Lessor[],
  devices: [] as Device[]
};

// Initialize Mock Data
// We intentionally use a simple hashed string or sync hash if possible, 
// but sticking to async with a logged completion message.
(async () => {
  try {
    const hashedPassword = await bcrypt.hash('password', 10);
    db.admins.push({
      id: 'admin-1',
      email: 'admin@leaseo.com',
      password: hashedPassword
    });
    
    // Add a default lessor for testing
    const lessorPass = await bcrypt.hash('password', 10);
    db.lessors.push({
       id: 'l1',
       fullName: 'Partner One',
       email: 'partner1@leaseo.com',
       password: lessorPass,
       isActive: true,
       createdAt: new Date()
    });
    
    console.log('--- MOCK DB INITIALIZED ---');
    console.log('Admin:  admin@leaseo.com / password');
    console.log('Lessor: partner1@leaseo.com / password');
    console.log('---------------------------');
  } catch (e) {
    console.error("Error initializing mock DB:", e);
  }
})();

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Auth Middleware
const authenticateToken = (req: any, res: any, next: any) => {
  const token = req.headers['authorization'];
  if (!token) return res.sendStatus(401);
  jwt.verify(token, SECRET_KEY, (err: any, user: any) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Login Route
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  console.log(`Login attempt for: ${email}`);
  
  try {
    // 1. Check Admin
    const admin = db.admins.find(a => a.email === email);
    if (admin) {
        const isValid = await bcrypt.compare(password, admin.password);
        if (isValid) {
            console.log('Admin login successful');
            const token = jwt.sign({ id: admin.id, role: 'ADMIN' }, SECRET_KEY);
            return res.json({ token, user: { ...admin, role: 'ADMIN' } });
        }
    }

    // 2. Check Lessor
    const lessor = db.lessors.find(l => l.email === email);
    if (lessor) {
        const isValid = await bcrypt.compare(password, lessor.password);
        if (isValid) {
            if (!lessor.isActive) return res.status(403).json({ error: 'Account inactive' });
            
            // Update last login
            lessor.lastLogin = new Date();
            
            console.log('Lessor login successful');
            const token = jwt.sign({ id: lessor.id, role: 'LESSOR' }, SECRET_KEY);
            return res.json({ token, user: { ...lessor, role: 'LESSOR' } });
        }
    }
    
    console.log('Login failed: Invalid credentials');
    res.status(401).json({ error: 'Invalid credentials' });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// --- ADMIN: Manage Lessors ---

// Create Lessor (Admin only)
app.post('/api/lessors', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'ADMIN') return res.sendStatus(403);
  
  const { fullName, email, password } = req.body;
  
  if (db.lessors.some(l => l.email === email)) {
    return res.status(400).json({ error: 'Email already exists' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const lessor: Lessor = {
      id: Math.random().toString(36).substr(2, 9),
      fullName,
      email,
      password: hashedPassword,
      isActive: true,
      createdAt: new Date()
    };
    db.lessors.push(lessor);
    res.json(lessor);
  } catch (e) {
    res.status(400).json({ error: 'Invalid data' });
  }
});

// Update Lessor (Edit details, password, or status)
app.put('/api/lessors/:id', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'ADMIN') return res.sendStatus(403);
  
  const { id } = req.params;
  const { password, isActive, fullName, email } = req.body;
  
  const lessorIndex = db.lessors.findIndex(l => l.id === id);
  if (lessorIndex === -1) return res.status(404).json({ error: 'Lessor not found' });

  const lessor = db.lessors[lessorIndex];
  
  if (fullName) lessor.fullName = fullName;
  if (email) lessor.email = email;
  if (isActive !== undefined) lessor.isActive = isActive;
  if (password) lessor.password = await bcrypt.hash(password, 10);

  db.lessors[lessorIndex] = lessor;
  res.json(lessor);
});

// Delete Lessor
app.delete('/api/lessors/:id', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'ADMIN') return res.sendStatus(403);
  
  const initialLength = db.lessors.length;
  db.lessors = db.lessors.filter(l => l.id !== req.params.id);
  
  if (db.lessors.length === initialLength) {
     return res.status(404).json({ error: 'Lessor not found' });
  }
  
  res.sendStatus(204);
});

// Get All Lessors
app.get('/api/lessors', authenticateToken, async (req: any, res) => {
  if (req.user.role !== 'ADMIN') return res.sendStatus(403);
  res.json(db.lessors);
});

// --- DATA ENDPOINTS ---

app.get('/api/devices', authenticateToken, async (req: any, res) => {
  // If Admin, get all. If Lessor, get own.
  let devices = db.devices;
  if (req.user.role !== 'ADMIN') {
    devices = devices.filter(d => d.lessorId === req.user.id);
  }
  
  // Need to mimic "include: { lessor: true }"
  const result = devices.map(d => {
    const lessor = db.lessors.find(l => l.id === d.lessorId);
    return { ...d, lessor };
  });

  res.json(result);
});

// Bind to 0.0.0.0 to ensure accessibility in all environments
app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
