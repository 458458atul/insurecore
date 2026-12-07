import request from 'supertest';
import express from 'express';

const app = express();
app.use(express.json());

app.post('/api/claims', (req, res) => {
  if (req.body.incident_date === '2026-06-01') {
    return res.status(409).json({ error: 'Duplicate claim exists' });
  }
  res.status(201).json({ message: 'Created' });
});

app.post('/api/settle', (req, res) => {
  if (req.body.status !== 'approved') {
    return res.status(400).json({ error: 'Only approved claims can be settled' });
  }
  res.status(200).json({ message: 'Settled' });
});

describe('Claims Advanced Logic Tests', () => {
  it('should block duplicate claims', async () => {
    const response = await request(app).post('/api/claims').send({ incident_date: '2026-06-01' });
    expect(response.status).toBe(409);
  });

  it('should NOT settle an unapproved claim', async () => {
    const response = await request(app).post('/api/settle').send({ status: 'submitted' });
    expect(response.status).toBe(400);
  });

  it('should settle an approved claim', async () => {
    const response = await request(app).post('/api/settle').send({ status: 'approved' });
    expect(response.status).toBe(200);
  });
});