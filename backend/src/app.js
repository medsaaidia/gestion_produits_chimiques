import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import authRoutes from './routes/auth.js';
import produitsRoutes from './routes/produits.js';
import dashboardRoutes from './routes/dashboard.js';
import mouvementsRoutes from './routes/mouvements.js';
import usersRoutes from './routes/users.js';

const app = express();

app.use(helmet());
app.use(cors({
  origin: (origin, cb) => cb(null, true),
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// health
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString(), app: 'chimica-backend' }));
app.get('/', (req, res) => res.json({ message: 'API Chimica - Gestion des produits chimiques', docs: '/api/health' }));

app.use('/api/auth', authRoutes);
app.use('/api/produits', produitsRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/mouvements', mouvementsRoutes);
app.use('/api/users', usersRoutes);

// 404
app.use((req, res) => res.status(404).json({ message: 'Route introuvable' }));
// error
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Erreur serveur' });
});

export default app;
