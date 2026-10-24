import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuid } from 'uuid';
import { store } from '../utils/store.js';
import { isMemoryMode, getPool } from '../config/db.js';

const router = Router();

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email et mot de passe requis' });

  let user = null;
  if (isMemoryMode() || !getPool()) {
    user = store.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  } else {
    const { rows } = await getPool().query('SELECT * FROM users WHERE email=$1', [email.toLowerCase()]);
    user = rows[0] || null;
  }
  if (!user) return res.status(401).json({ message: 'Identifiants invalides' });
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ message: 'Identifiants invalides' });

  const token = jwt.sign({ id: user.id, email: user.email, nom: user.nom, role: user.role }, process.env.JWT_SECRET, { expiresIn: '8h' });
  res.json({ token, user: { id: user.id, nom: user.nom, email: user.email, role: user.role } });
});

router.post('/register', async (req, res) => {
  const { nom, email, password, role } = req.body;
  if (!nom || !email || !password) return res.status(400).json({ message: 'Champs manquants' });
  if (password.length < 6) return res.status(400).json({ message: 'Mot de passe trop court (6 min)' });

  const exists = isMemoryMode() || !getPool()
    ? store.users.some(u => u.email.toLowerCase() === email.toLowerCase())
    : (await getPool().query('SELECT 1 FROM users WHERE email=$1', [email.toLowerCase()])).rowCount > 0;

  if (exists) return res.status(409).json({ message: 'Email déjà utilisé' });

  const hash = await bcrypt.hash(password, 10);
  const user = { id: uuid(), nom, email: email.toLowerCase(), password: hash, role: role || 'technicien', created_at: new Date().toISOString() };

  if (isMemoryMode() || !getPool()) {
    store.add('users', user);
  } else {
    await getPool().query('INSERT INTO users (id,nom,email,password,role) VALUES ($1,$2,$3,$4,$5)', [user.id, user.nom, user.email, user.password, user.role]);
  }
  const token = jwt.sign({ id: user.id, email: user.email, nom: user.nom, role: user.role }, process.env.JWT_SECRET, { expiresIn: '8h' });
  res.status(201).json({ token, user: { id: user.id, nom: user.nom, email: user.email, role: user.role } });
});

router.get('/me', async (req, res) => {
  // Optionnel : protégé côté app.js, mais on le laisse ouvert pour démo et on vérifie token si présent
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Non authentifié' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    res.json(payload);
  } catch {
    res.status(401).json({ message: 'Token invalide' });
  }
});

export default router;
