import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import 'dotenv/config';

import donorsRouter from './routes/donors.js';
import requestsRouter from './routes/requests.js';
import bloodRouter from './routes/blood.routes.js';
import organsRouter from './routes/organs.routes.js';
import alertsRouter from './routes/alerts.routes.js';
import fridgesRouter from './routes/fridges.routes.js';
import authRouter from './routes/auth.routes.js';
import { repo } from './repo.js';
import { attachUser } from './middleware/auth.js'; // JS file allowed

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
app.use(attachUser);

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.use('/api/auth', authRouter);
app.use('/api/donors', donorsRouter);
app.use('/api/requests', requestsRouter);
app.use('/api/blood-units', bloodRouter);
app.use('/api/organs', organsRouter);
app.use('/api/alerts', alertsRouter);
app.use('/api/fridges', fridgesRouter);

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`API on http://localhost:${port}`));

// Seed on boot if empty
if (repo.donors.length === 0) {
  const { seed } = await import('./seed.js');
  seed();
}
