import { Router } from 'express';
import { store } from '../utils/store.js';
import { isMemoryMode, getPool } from '../config/db.js';
import { auth, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', auth, async (req, res) => {
  if (isMemoryMode() || !getPool()) {
    return res.json(store.users.map(u => ({ id: u.id, nom: u.nom, email: u.email, role: u.role, created_at: u.created_at })));
  }
  const r = await getPool().query('SELECT id,nom,email,role,created_at FROM users ORDER BY created_at DESC');
  res.json(r.rows);
});

export default router;
