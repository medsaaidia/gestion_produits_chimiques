import { Router } from 'express';
import { store } from '../utils/store.js';
import { isMemoryMode, getPool } from '../config/db.js';

const router = Router();

router.get('/', async (req, res) => {
  const { page = 1, limit = 20, type, search } = req.query;
  let rows;
  if (isMemoryMode() || !getPool()) {
    rows = [...store.mouvements].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    if (type) rows = rows.filter(m => m.type === type);
    if (search) {
      const s = search.toLowerCase();
      rows = rows.filter(m => (m.motif + m.utilisateur).toLowerCase().includes(s));
    }
    // enrichir avec nom produit
    rows = rows.map(m => {
      const p = store.find('produits', m.produit_id);
      return { ...m, produit_nom: p?.nom || 'Produit supprimé', produit_formule: p?.formule || '' };
    });
    const total = rows.length;
    const start = (Number(page) - 1) * Number(limit);
    return res.json({ rows: rows.slice(start, start + Number(limit)), total });
  } else {
    let where = [];
    let params = [];
    let idx = 1;
    if (type) { where.push(`m.type=$${idx}`); params.push(type); idx++; }
    if (search) { where.push(`m.motif ILIKE $${idx}`); params.push(`%${search}%`); idx++; }
    const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const countRes = await getPool().query(`SELECT COUNT(*) FROM mouvements m ${whereSql}`, params);
    const total = parseInt(countRes.rows[0].count, 10);
    const offset = (Number(page) - 1) * Number(limit);
    const resQ = await getPool().query(
      `SELECT m.*, p.nom as produit_nom, p.formule as produit_formule FROM mouvements m LEFT JOIN produits p ON p.id=m.produit_id ${whereSql} ORDER BY m.created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`,
      [...params, Number(limit), offset]
    );
    return res.json({ rows: resQ.rows, total });
  }
});

export default router;
