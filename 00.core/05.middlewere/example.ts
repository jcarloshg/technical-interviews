import express, { Request, Response, NextFunction } from 'express';

const app = express();
app.use(express.json());

// 1. Defining a custom interface to extend the Request object
// This allows us to attach custom data (like a user) to the request
interface AuthRequest extends Request {
  userRole?: string;
}

// 2. Logger Middleware
const logger = (req: Request, res: Response, next: NextFunction): void => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.path}`);
  next();
};

// 3. Auth Guard Middleware (Using the extended interface)
const authGuard = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const apiKey = req.headers['x-api-key'];

  if (apiKey === 'top-secret') {
    req.userRole = 'admin'; // We can safely attach this because of our interface
    next();
  } else {
    res.status(401).json({ error: 'Unauthorized' });
  }
};

// Application-level middleware
app.use(logger);

// Public Route
app.get('/health', (req: Request, res: Response) => {
  res.status(200).send('OK');
});

// Protected Route
app.get('/secure-data', authGuard, (req: AuthRequest, res: Response) => {
  // TypeScript knows userRole exists here!
  res.json({
    message: 'Sensitive data accessed',
    role: req.userRole
  });
});

app.listen(3000, () => {
  console.log('🚀 TS Server running on http://localhost:3000');
});