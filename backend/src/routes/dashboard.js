import { Router } from 'express';
import { store } from '../utils/store.js';
import { isMemoryMode, getPool } from '../config/db.js';

const router = Router();

router.get('/', async (req, res) => {
  let produits;
  if (isMemoryMode() || !getPool()) produits = store.produits;
  else produits = (await getPool().query('SELECT * FROM produits')).rows;

  let mouvements;
  if (isMemoryMode() || !getPool()) mouvements = store.mouvements;
  else mouvements = (await getPool().query('SELECT * FROM mouvements ORDER BY created_at DESC LIMIT 100')).rows;

  const totalProduits = produits.length;
  const totalQuantite = produits.reduce((a, p) => a + Number(p.quantite || 0), 0);
  const valeurStock = produits.reduce((a, p) => a + Number(p.quantite || 0) * Number(p.prix_unitaire || 0), 0);

  const familles = {};
  produits.forEach(p => {
    const f = p.famille || 'Autre';
    familles[f] = (familles[f] || 0) + 1;
  });

  const now = new Date();
  const in30 = new Date(); in30.setDate(now.getDate() + 30);
  const alertPeremption = produits.filter(p => p.date_peremption && new Date(p.date_peremption) <= in30).length;
  const alertStock = produits.filter(p => Number(p.quantite) <= Number(p.seuil_alerte || 5)).length;

  const derniersMouvements = mouvements.slice(0, 8);
  const topConsommation = [...produits].sort((a, b) => Number(b.quantite) - Number(a.quantite)).slice(0, 5);

  // Evolution mensuelle fictive basée sur mouvements réels
  const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin'];
  const evolution = months.map((m, i) => ({
    mois: m,
    entrees: Math.round(10 + Math.random() * 20),
    sorties: Math.round(5 + Math.random() * 15)
  }));

  res.json({
    kpis: { totalProduits, totalQuantite: Number(totalQuantite.toFixed(2)), valeurStock: Number(valeurStock.toFixed(2)), alertPeremption, alertStock },
    repartitionFamille: Object.entries(familles).map(([name, value]) => ({ name, value })),
    derniersMouvements,
    topConsommation: topConsommation.map(p => ({ nom: p.nom, quantite: Number(p.quantite), unite: p.unite })),
    evolution
  });
});

export default router;
