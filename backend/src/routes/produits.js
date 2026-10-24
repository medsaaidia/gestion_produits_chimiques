import { Router } from 'express';
import { v4 as uuid } from 'uuid';
import { z } from 'zod';
import { store } from '../utils/store.js';
import { isMemoryMode, getPool } from '../config/db.js';
import { auth } from '../middleware/auth.js';

const router = Router();

const produitSchema = z.object({
  nom: z.string().min(2),
  formule: z.string().optional().nullable(),
  cas: z.string().optional().nullable(),
  famille: z.string().optional().nullable(),
  quantite: z.coerce.number().min(0),
  unite: z.string().default('L'),
  seuil_alerte: z.coerce.number().min(0).optional(),
  emplacement: z.string().optional().nullable(),
  fournisseur: z.string().optional().nullable(),
  date_peremption: z.string().optional().nullable(),
  date_reception: z.string().optional().nullable(),
  classe_danger: z.string().optional().nullable(),
  pictogrammes: z.array(z.string()).optional(),
  lot: z.string().optional().nullable(),
  prix_unitaire: z.coerce.number().min(0).optional(),
  notes: z.string().optional().nullable(),
  sds_url: z.string().optional().nullable()
});

// Helpers abstraits
async function listProduits({ search, famille, danger, sort = 'nom', order = 'asc', page = 1, limit = 50 }) {
  let rows;
  if (isMemoryMode() || !getPool()) {
    rows = [...store.produits];
    if (search) {
      const s = search.toLowerCase();
      rows = rows.filter(p => [p.nom, p.formule, p.cas, p.fournisseur, p.emplacement, p.famille].join(' ').toLowerCase().includes(s));
    }
    if (famille) rows = rows.filter(p => p.famille === famille);
    if (danger) rows = rows.filter(p => p.classe_danger === danger);
    rows.sort((a, b) => {
      const av = (a[sort] ?? '').toString().toLowerCase();
      const bv = (b[sort] ?? '').toString().toLowerCase();
      if (order === 'desc') return bv.localeCompare(av);
      return av.localeCompare(bv);
    });
    const total = rows.length;
    const start = (page - 1) * limit;
    return { rows: rows.slice(start, start + limit), total };
  } else {
    // Postgres
    let where = [];
    let params = [];
    let idx = 1;
    if (search) {
      where.push(`(nom ILIKE $${idx} OR formule ILIKE $${idx} OR cas ILIKE $${idx} OR fournisseur ILIKE $${idx} OR famille ILIKE $${idx})`);
      params.push(`%${search}%`);
      idx++;
    }
    if (famille) { where.push(`famille=$${idx}`); params.push(famille); idx++; }
    if (danger) { where.push(`classe_danger=$${idx}`); params.push(danger); idx++; }
    const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const allowedSort = ['nom', 'quantite', 'famille', 'date_peremption', 'created_at'];
    const sortCol = allowedSort.includes(sort) ? sort : 'nom';
    const ord = order === 'desc' ? 'DESC' : 'ASC';
    const countRes = await getPool().query(`SELECT COUNT(*) FROM produits ${whereSql}`, params);
    const total = parseInt(countRes.rows[0].count, 10);
    const offset = (page - 1) * limit;
    const res = await getPool().query(`SELECT * FROM produits ${whereSql} ORDER BY ${sortCol} ${ord} LIMIT $${idx} OFFSET $${idx + 1}`, [...params, limit, offset]);
    return { rows: res.rows, total };
  }
}

router.get('/', async (req, res) => {
  const { search, famille, danger, sort, order, page, limit } = req.query;
  const result = await listProduits({
    search, famille, danger, sort, order,
    page: parseInt(page) || 1,
    limit: Math.min(parseInt(limit) || 50, 100)
  });
  res.json(result);
});

router.get('/meta/familles', async (req, res) => {
  if (isMemoryMode() || !getPool()) {
    const familles = [...new Set(store.produits.map(p => p.famille).filter(Boolean))];
    const dangers = [...new Set(store.produits.map(p => p.classe_danger).filter(Boolean))];
    return res.json({ familles, dangers });
  }
  const f = await getPool().query('SELECT DISTINCT famille FROM produits WHERE famille IS NOT NULL');
  const d = await getPool().query('SELECT DISTINCT classe_danger FROM produits WHERE classe_danger IS NOT NULL');
  res.json({ familles: f.rows.map(r => r.famille), dangers: d.rows.map(r => r.classe_danger) });
});

router.get('/alerts', async (req, res) => {
  let produits;
  if (isMemoryMode() || !getPool()) produits = store.produits;
  else produits = (await getPool().query('SELECT * FROM produits')).rows;

  const now = new Date();
  const in30 = new Date(); in30.setDate(now.getDate() + 30);
  const in90 = new Date(); in90.setDate(now.getDate() + 90);

  const lowStock = produits.filter(p => Number(p.quantite) <= Number(p.seuil_alerte || 5));
  const expiringSoon = produits.filter(p => p.date_peremption && new Date(p.date_peremption) <= in30 && new Date(p.date_peremption) >= now);
  const expired = produits.filter(p => p.date_peremption && new Date(p.date_peremption) < now);
  const expiring90 = produits.filter(p => p.date_peremption && new Date(p.date_peremption) <= in90 && new Date(p.date_peremption) > in30);

  res.json({ lowStock, expiringSoon, expired, expiring90, counts: { lowStock: lowStock.length, expiringSoon: expiringSoon.length, expired: expired.length } });
});

router.get('/:id', async (req, res) => {
  let p = null;
  if (isMemoryMode() || !getPool()) p = store.find('produits', req.params.id);
  else {
    const r = await getPool().query('SELECT * FROM produits WHERE id=$1', [req.params.id]);
    p = r.rows[0] || null;
  }
  if (!p) return res.status(404).json({ message: 'Produit introuvable' });
  // mouvements liés
  let mouvements = [];
  if (isMemoryMode() || !getPool()) mouvements = store.mouvements.filter(m => m.produit_id === p.id).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  else mouvements = (await getPool().query('SELECT * FROM mouvements WHERE produit_id=$1 ORDER BY created_at DESC', [p.id])).rows;
  res.json({ ...p, mouvements });
});

router.post('/', auth, async (req, res) => {
  const parsed = produitSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Validation échouée', errors: parsed.error.flatten() });

  const id = uuid();
  const now = new Date().toISOString();
  const prod = { id, ...parsed.data, pictogrammes: parsed.data.pictogrammes || [], created_at: now, updated_at: now };

  if (isMemoryMode() || !getPool()) {
    store.add('produits', prod);
  } else {
    await getPool().query(
      `INSERT INTO produits (id,nom,formule,cas,famille,quantite,unite,seuil_alerte,emplacement,fournisseur,date_peremption,date_reception,classe_danger,pictogrammes,lot,prix_unitaire,notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)`,
      [id, prod.nom, prod.formule, prod.cas, prod.famille, prod.quantite, prod.unite, prod.seuil_alerte, prod.emplacement, prod.fournisseur, prod.date_peremption || null, prod.date_reception || null, prod.classe_danger, prod.pictogrammes, prod.lot, prod.prix_unitaire || 0, prod.notes]
    );
  }
  res.status(201).json(prod);
});

router.put('/:id', auth, async (req, res) => {
  const parsed = produitSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Validation échouée', errors: parsed.error.flatten() });

  if (isMemoryMode() || !getPool()) {
    const updated = store.update('produits', req.params.id, parsed.data);
    if (!updated) return res.status(404).json({ message: 'Produit introuvable' });
    return res.json(updated);
  } else {
    const fields = Object.keys(parsed.data);
    if (!fields.length) return res.status(400).json({ message: 'Aucun champ à mettre à jour' });
    const set = fields.map((f, i) => `${f}=$${i + 2}`).join(', ');
    const vals = fields.map(f => parsed.data[f]);
    await getPool().query(`UPDATE produits SET ${set}, updated_at=NOW() WHERE id=$1`, [req.params.id, ...vals]);
    const r = await getPool().query('SELECT * FROM produits WHERE id=$1', [req.params.id]);
    res.json(r.rows[0]);
  }
});

router.delete('/:id', auth, async (req, res) => {
  if (isMemoryMode() || !getPool()) {
    const ok = store.remove('produits', req.params.id);
    if (!ok) return res.status(404).json({ message: 'Produit introuvable' });
    return res.json({ message: 'Supprimé' });
  } else {
    const r = await getPool().query('DELETE FROM produits WHERE id=$1', [req.params.id]);
    if (r.rowCount === 0) return res.status(404).json({ message: 'Produit introuvable' });
    res.json({ message: 'Supprimé' });
  }
});

// Mouvement de stock sur un produit
router.post('/:id/mouvement', auth, async (req, res) => {
  const { type, quantite, motif } = req.body;
  if (!['entree', 'sortie'].includes(type)) return res.status(400).json({ message: 'type doit être entree|sortie' });
  const q = Number(quantite);
  if (!q || q <= 0) return res.status(400).json({ message: 'Quantité invalide' });

  let produit;
  if (isMemoryMode() || !getPool()) produit = store.find('produits', req.params.id);
  else produit = (await getPool().query('SELECT * FROM produits WHERE id=$1', [req.params.id])).rows[0];

  if (!produit) return res.status(404).json({ message: 'Produit introuvable' });

  const newQty = type === 'entree' ? Number(produit.quantite) + q : Number(produit.quantite) - q;
  if (newQty < 0) return res.status(400).json({ message: 'Stock insuffisant' });

  const mouvement = {
    id: uuid(),
    produit_id: produit.id,
    type, quantite: q, motif: motif || '',
    utilisateur: req.user?.nom || req.user?.email || 'Système',
    created_at: new Date().toISOString()
  };

  if (isMemoryMode() || !getPool()) {
    store.add('mouvements', mouvement);
    store.update('produits', produit.id, { quantite: newQty });
  } else {
    await getPool().query('INSERT INTO mouvements (id,produit_id,type,quantite,motif,utilisateur) VALUES ($1,$2,$3,$4,$5,$6)', [mouvement.id, mouvement.produit_id, mouvement.type, mouvement.quantite, mouvement.motif, mouvement.utilisateur]);
    await getPool().query('UPDATE produits SET quantite=$1, updated_at=NOW() WHERE id=$2', [newQty, produit.id]);
  }

  res.status(201).json({ mouvement, newQuantite: newQty });
});

export default router;
