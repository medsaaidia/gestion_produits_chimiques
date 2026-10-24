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

// Helmet configuré pour autoriser l'aperçu en iframe (e2b preview) + cross-origin
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
  frameguard: false
}));
app.use(cors({
  origin: (origin, cb) => cb(null, true),
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// health
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString(), app: 'chimica-backend' }));
app.get('/', (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>Chimica API • Gestion produits chimiques</title>
<style>
*{font-family:Inter,system-ui,sans-serif}body{margin:0;background:#f8fafc;color:#0f172a}
.wrap{max-width:900px;margin:40px auto;padding:24px}
.card{background:#fff;border:1px solid #e2e8f0;border-radius:20px;padding:24px;box-shadow:0 10px 30px rgba(0,0,0,.06)}
h1{font-size:28px;margin:0;display:flex;gap:12px;align-items:center}
.badge{display:inline-flex;padding:4px 10px;border-radius:999px;background:#0d9488;color:#fff;font-size:12px;font-weight:700}
a{color:#0d9488;font-weight:600;text-decoration:none}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-top:16px}
.kpi{background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:14px}
.kpi b{font-size:20px}
code{background:#f1f5f9;padding:2px 6px;border-radius:6px;font-size:12px}
</style>
</head>
<body>
<div class="wrap">
  <div class="card">
    <h1>🧪 Chimica API <span class="badge">ONLINE</span></h1>
    <p>API de gestion des produits chimiques — backend Node.js / Express</p>
    <p><b>Health:</b> <a href="/api/health">/api/health</a> • <b>Frontend:</b> <a href="http://localhost:5173" target="_blank">http://localhost:5173</a></p>
    <div class="grid">
      <div class="kpi"><div style="font-size:11px;opacity:.6;font-weight:700;letter-spacing:.08em">PRODUITS</div><b>8 références</b><div style="font-size:12px;opacity:.7">GET /api/produits</div></div>
      <div class="kpi"><div style="font-size:11px;opacity:.6;font-weight:700;letter-spacing:.08em">ALERTES</div><b>Stock & péremption</b><div style="font-size:12px;opacity:.7">GET /api/produits/alerts</div></div>
      <div class="kpi"><div style="font-size:11px;opacity:.6;font-weight:700;letter-spacing:.08em">AUTH</div><b>JWT</b><div style="font-size:12px;opacity:.7">POST /api/auth/login<br/><code>admin@chimica.tn / admin123</code></div></div>
    </div>
    <p style="margin-top:16px;font-size:13px;opacity:.7">Aperçu port 5000 actif • CORS ouvert • Helmet assoupli pour iframe • <code>${new Date().toISOString()}</code></p>
  </div>
</div>
</body>
</html>`);
});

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
