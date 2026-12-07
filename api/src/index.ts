import multer from 'multer';
import path from 'path';
import fs from 'fs';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { pool } from './config/db';
import { authenticateToken, AuthRequest } from './middleware/auth';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_key_change_me';

// Security & Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// --- Swagger Configuration ---
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'InsureCore API',
      version: '1.0.0',
      description: 'API documentation for InsureCore Insurance Platform',
    },
    servers: [{ url: 'http://localhost:5000', description: 'Development server' }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
  },
  apis: ['./src/index.ts'],
};
const swaggerDocs = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Health check endpoint
 *     tags: [System]
 *     responses:
 *       200:
 *         description: API is running
 */
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'InsureCore API is running' });
});

/**
 * @swagger
 * /api/users/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email: { type: string }
 *               password: { type: string }
 *               role: { type: string, enum: [policyholder, claims_officer, underwriter, finance_officer, admin] }
 *     responses:
 *       201:
 *         description: User registered successfully
 *       409:
 *         description: Email already exists
 */
app.post('/api/users/register', async (req, res) => {
  try {
    const { email, password, role, first_name, last_name } = req.body;
    if (!email || !password || !role) {
      return res.status(400).json({ error: 'Email, password, and role are required' });
    }
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const result = await pool.query(
      `INSERT INTO users (email, password_hash, role, first_name, last_name) 
       VALUES ($1, $2, $3, $4, $5) RETURNING id, email, role`,
      [email, passwordHash, role, first_name, last_name]
    );
    res.status(201).json({ message: 'User registered successfully', user: result.rows[0] });
  } catch (error: any) {
    if (error.code === '23505') return res.status(409).json({ error: 'Email already exists' });
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /api/users/login:
 *   post:
 *     summary: Login and get JWT token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email: { type: string }
 *               password: { type: string }
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid credentials
 */
app.post('/api/users/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) return res.status(401).json({ error: 'Invalid email or password' });
    const user = result.rows[0];
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) return res.status(401).json({ error: 'Invalid email or password' });
    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
    res.status(200).json({ message: 'Login successful', token, user: { id: user.id, email: user.email, role: user.role } });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /api/policies:
 *   post:
 *     summary: Create a new policy (Policyholder only)
 *     tags: [Policies]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               product_id: { type: string }
 *               start_date: { type: string, format: date }
 *               end_date: { type: string, format: date }
 *               premium_amount: { type: number }
 *     responses:
 *       201:
 *         description: Policy created successfully
 */
app.post('/api/policies', authenticateToken, async (req: AuthRequest, res) => {
  try {
    if (req.user.role !== 'policyholder') return res.status(403).json({ error: 'Only policyholders can create a policy' });
    const { product_id, start_date, end_date, premium_amount } = req.body;
    if (!product_id || !start_date || !end_date || !premium_amount) return res.status(400).json({ error: 'All fields are required' });
    const policyNumber = 'POL-' + Math.floor(100000 + Math.random() * 900000);
    const result = await pool.query(
      `INSERT INTO policies (policy_number, user_id, product_id, start_date, end_date, premium_amount) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [policyNumber, req.user.id, product_id, start_date, end_date, premium_amount]
    );
    res.status(201).json({ message: 'Policy created successfully', policy: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /api/claims:
 *   post:
 *     summary: Submit a new claim
 *     tags: [Claims]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               policy_id: { type: string }
 *               incident_date: { type: string, format: date }
 *               description: { type: string }
 *               claim_amount: { type: number }
 *     responses:
 *       201:
 *         description: Claim submitted successfully
 *       409:
 *         description: Duplicate claim exists
 */
app.post('/api/claims', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { policy_id, incident_date, description, claim_amount } = req.body;
    const userId = req.user.id;
    if (!policy_id || !incident_date || !description || !claim_amount) return res.status(400).json({ error: 'All fields are required' });
    const policyCheck = await pool.query('SELECT * FROM policies WHERE id = $1 AND user_id = $2', [policy_id, userId]);
    if (policyCheck.rows.length === 0) return res.status(404).json({ error: 'Policy not found' });
    const policy = policyCheck.rows[0];
    if (policy.status !== 'active') return res.status(400).json({ error: 'Policy is not active' });
    const duplicateCheck = await pool.query('SELECT * FROM claims WHERE policy_id = $1 AND incident_date = $2', [policy_id, incident_date]);
    if (duplicateCheck.rows.length > 0) return res.status(409).json({ error: 'A claim for this incident date already exists.' });
    const claimNumber = 'CLM-' + Math.floor(100000 + Math.random() * 900000);
    const result = await pool.query(
      `INSERT INTO claims (claim_number, policy_id, user_id, incident_date, description, claim_amount) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [claimNumber, policy_id, userId, incident_date, description, claim_amount]
    );
    res.status(201).json({ message: 'Claim submitted successfully', claim: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /api/claims/{id}/status:
 *   put:
 *     summary: Approve or reject a claim (Staff only)
 *     tags: [Claims]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status: { type: string, enum: [approved, rejected] }
 *               approved_amount: { type: number }
 *     responses:
 *       200:
 *         description: Claim updated successfully
 */
app.put('/api/claims/:id/status', authenticateToken, async (req: AuthRequest, res) => {
  try {
    if (req.user.role !== 'claims_officer' && req.user.role !== 'admin') return res.status(403).json({ error: 'Only claims officers can review' });
    const { id } = req.params;
    const { status, approved_amount } = req.body;
    if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ error: 'Invalid status' });
    const result = await pool.query(
      `UPDATE claims SET status = $1, approved_amount = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *`,
      [status, status === 'approved' ? approved_amount : null, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Claim not found' });
    res.json({ message: `Claim ${status} successfully`, claim: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /api/claims/{id}/settle:
 *   post:
 *     summary: Settle a claim (Finance only)
 *     tags: [Claims]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Claim settled successfully
 */
app.post('/api/claims/:id/settle', authenticateToken, async (req: AuthRequest, res) => {
  try {
    if (req.user.role !== 'finance_officer' && req.user.role !== 'admin') return res.status(403).json({ error: 'Only finance officers can settle' });
    const { id } = req.params;
    const claimCheck = await pool.query('SELECT * FROM claims WHERE id = $1', [id]);
    if (claimCheck.rows.length === 0) return res.status(404).json({ error: 'Claim not found' });
    if (claimCheck.rows[0].status !== 'approved') return res.status(400).json({ error: 'Only approved claims can be settled' });
    const result = await pool.query(`UPDATE claims SET status = 'settled', updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *`, [id]);
    res.json({ message: 'Claim settled successfully', claim: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /api/claims/{id}/assess:
 *   post:
 *     summary: Assess a claim via Python Engine
 *     tags: [Claims]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               age: { type: number }
 *               coverage_amount: { type: number }
 *               has_existing_conditions: { type: boolean }
 *     responses:
 *       200:
 *         description: Claim assessed successfully
 */
app.post('/api/claims/:id/assess', authenticateToken, async (req: AuthRequest, res) => {
  try {
    if (req.user.role !== 'underwriter' && req.user.role !== 'admin') return res.status(403).json({ error: 'Only underwriters can assess' });
    const { id } = req.params;
    const { age, coverage_amount, has_existing_conditions } = req.body;
    const claimCheck = await pool.query('SELECT * FROM claims WHERE id = $1', [id]);
    if (claimCheck.rows.length === 0) return res.status(404).json({ error: 'Claim not found' });
    const claim = claimCheck.rows[0];
    if (claim.status !== 'submitted') return res.status(400).json({ error: 'Only submitted claims can be assessed' });
    const pythonResponse = await fetch('http://localhost:8000/api/premium/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ base_premium: claim.claim_amount, age, coverage_amount, has_existing_conditions })
    });
    if (!pythonResponse.ok) throw new Error('Failed to connect to Python service');
    const assessmentResult = await pythonResponse.json();
    const result = await pool.query(`UPDATE claims SET status = 'under_review', updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *`, [id]);
    res.json({ message: 'Claim assessed successfully', assessment: assessmentResult, claim: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * @swagger
 * /api/claims/my:
 *   get:
 *     summary: Get logged-in user's claims
 *     tags: [Claims]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of claims
 */
app.get('/api/claims/my', authenticateToken, async (req: AuthRequest, res) => {
  try {
    const result = await pool.query('SELECT * FROM claims WHERE user_id = $1 ORDER BY created_at DESC', [req.user.id]);
    res.json({ claims: result.rows });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// --- 10. DOCUMENT UPLOAD API ---
// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ storage: storage });

// Upload endpoint
app.post('/api/claims/:id/documents', authenticateToken, upload.single('document'), async (req: AuthRequest, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { id } = req.params; // Claim ID
    const fileUrl = `/uploads/${req.file.filename}`;

    // Update claim with document URL (assuming we have a documents column, or just log it)
    // For simplicity, let's just return success
    res.status(201).json({
      message: 'Document uploaded successfully',
      file: {
        filename: req.file.filename,
        path: fileUrl,
        size: req.file.size
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Server Start
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});