// Store hybride : Postgres si dispo, sinon mémoire + persistance JSON
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuid } from 'uuid';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, '../../data.json');

let data = { users: [], produits: [], mouvements: [] };

function load() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      if (!data.users) data.users = [];
      if (!data.produits) data.produits = [];
      if (!data.mouvements) data.mouvements = [];
    } else {
      seedDefaults();
      persist();
    }
  } catch (e) {
    seedDefaults();
  }
}
function persist() {
  try { fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2)); } catch {}
}
function seedDefaults() {
  // admin user : password = admin123 (bcrypt)
  data.users = [
    {
      id: '00000000-0000-0000-0000-000000000001',
      nom: 'Admin Laboratoire',
      email: 'admin@chimica.tn',
      // bcryptjs hash for admin123
      password: '$2a$10$ci6mNB31SPbxAF.7UjvJjuPRXWsDdarW8mohdpXkm/otoAT7Qp7G.',
      role: 'admin',
      created_at: new Date().toISOString()
    },
    {
      id: '00000000-0000-0000-0000-000000000002',
      nom: 'Fatma Ben Ali',
      email: 'fatma@chimica.tn',
      password: '$2a$10$ci6mNB31SPbxAF.7UjvJjuPRXWsDdarW8mohdpXkm/otoAT7Qp7G.',
      role: 'technicien',
      created_at: new Date().toISOString()
    }
  ];
  data.produits = [
    {
      id: uuid(),
      nom: 'Acide sulfurique 98%',
      formule: 'H₂SO₄',
      cas: '7664-93-9',
      famille: 'Acides',
      quantite: 12.5,
      unite: 'L',
      seuil_alerte: 3,
      emplacement: 'Armoire A1 - Étagère 2',
      fournisseur: 'Sigma-Aldrich',
      date_peremption: '2026-08-15',
      date_reception: '2024-02-10',
      classe_danger: 'Corrosif',
      pictogrammes: ['GHS05', 'GHS07'],
      lot: 'LOT-H2SO4-240210',
      prix_unitaire: 42.5,
      notes: 'Très corrosif, manipuler sous hotte.',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: uuid(),
      nom: 'Éthanol absolu',
      formule: 'C₂H₅OH',
      cas: '64-17-5',
      famille: 'Solvants',
      quantite: 2.0,
      unite: 'L',
      seuil_alerte: 5,
      emplacement: 'Armoire inflammables B2',
      fournisseur: 'Honeywell',
      date_peremption: '2027-01-20',
      date_reception: '2024-01-15',
      classe_danger: 'Inflammable',
      pictogrammes: ['GHS02', 'GHS07'],
      lot: 'LOT-ETH-240115',
      prix_unitaire: 18.9,
      notes: 'Stockage à l’abri de la lumière.',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: uuid(),
      nom: 'Hydroxyde de sodium',
      formule: 'NaOH',
      cas: '1310-73-2',
      famille: 'Bases',
      quantite: 8.0,
      unite: 'kg',
      seuil_alerte: 2,
      emplacement: 'Armoire A1 - Étagère 1',
      fournisseur: 'PanReac',
      date_peremption: '2026-12-31',
      date_reception: '2023-11-20',
      classe_danger: 'Corrosif',
      pictogrammes: ['GHS05'],
      lot: 'LOT-NAOH-231120',
      prix_unitaire: 25.0,
      notes: '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: uuid(),
      nom: 'Acétone',
      formule: 'C₃H₆O',
      cas: '67-64-1',
      famille: 'Solvants',
      quantite: 0.8,
      unite: 'L',
      seuil_alerte: 2,
      emplacement: 'Armoire B2',
      fournisseur: 'Fisher Scientific',
      date_peremption: '2026-05-10',
      date_reception: '2024-03-01',
      classe_danger: 'Inflammable',
      pictogrammes: ['GHS02', 'GHS07'],
      lot: 'LOT-ACET-240301',
      prix_unitaire: 15.3,
      notes: 'Très volatil.',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: uuid(),
      nom: 'Peroxyde d’hydrogène 30%',
      formule: 'H₂O₂',
      cas: '7722-84-1',
      famille: 'Oxydants',
      quantite: 5.0,
      unite: 'L',
      seuil_alerte: 1,
      emplacement: 'Réfrigérateur labo R1',
      fournisseur: 'Merck',
      date_peremption: '2026-03-01',
      date_reception: '2024-04-12',
      classe_danger: 'Oxydant',
      pictogrammes: ['GHS03', 'GHS05', 'GHS07'],
      lot: 'LOT-H2O2-240412',
      prix_unitaire: 31.0,
      notes: 'Conserver au froid.',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: uuid(),
      nom: 'Chloroforme',
      formule: 'CHCl₃',
      cas: '67-66-3',
      famille: 'Solvants chlorés',
      quantite: 3.5,
      unite: 'L',
      seuil_alerte: 1,
      emplacement: 'Armoire ventilée C1',
      fournisseur: 'Sigma-Aldrich',
      date_peremption: '2025-12-15',
      date_reception: '2023-06-10',
      classe_danger: 'Toxique',
      pictogrammes: ['GHS06', 'GHS08'],
      lot: 'LOT-CHCL3-230610',
      prix_unitaire: 55.0,
      notes: 'CMR suspecté.',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: uuid(),
      nom: 'Nitrate d’argent',
      formule: 'AgNO₃',
      cas: '7761-88-8',
      famille: 'Sels',
      quantite: 0.25,
      unite: 'kg',
      seuil_alerte: 0.1,
      emplacement: 'Armoire sécurisée D1',
      fournisseur: 'Carlo Erba',
      date_peremption: '2027-06-01',
      date_reception: '2024-05-05',
      classe_danger: 'Oxydant / Corrosif',
      pictogrammes: ['GHS03', 'GHS05', 'GHS09'],
      lot: 'LOT-AGNO3-240505',
      prix_unitaire: 210.0,
      notes: 'Photosensible.',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: uuid(),
      nom: 'Méthanol',
      formule: 'CH₃OH',
      cas: '67-56-1',
      famille: 'Solvants',
      quantite: 10.0,
      unite: 'L',
      seuil_alerte: 4,
      emplacement: 'Armoire B2',
      fournisseur: 'Honeywell',
      date_peremption: '2027-03-10',
      date_reception: '2024-02-28',
      classe_danger: 'Toxique / Inflammable',
      pictogrammes: ['GHS02', 'GHS06', 'GHS08'],
      lot: 'LOT-MEOH-240228',
      prix_unitaire: 22.0,
      notes: '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ];
  data.mouvements = [
    {
      id: uuid(),
      produit_id: data.produits[0].id,
      type: 'entree',
      quantite: 5,
      motif: 'Réapprovisionnement mensuel',
      utilisateur: 'Admin Laboratoire',
      created_at: new Date(Date.now() - 86400000 * 7).toISOString()
    },
    {
      id: uuid(),
      produit_id: data.produits[1].id,
      type: 'sortie',
      quantite: 1,
      motif: 'TP Chimie organique L2',
      utilisateur: 'Fatma Ben Ali',
      created_at: new Date(Date.now() - 86400000 * 2).toISOString()
    },
    {
      id: uuid(),
      produit_id: data.produits[3].id,
      type: 'sortie',
      quantite: 0.5,
      motif: 'Nettoyage verrerie',
      utilisateur: 'Fatma Ben Ali',
      created_at: new Date().toISOString()
    }
  ];
}

load();

export const store = {
  get users() { return data.users; },
  get produits() { return data.produits; },
  get mouvements() { return data.mouvements; },
  persist,
  add(collection, item) { data[collection].push(item); persist(); return item; },
  update(collection, id, patch) {
    const idx = data[collection].findIndex(i => i.id === id);
    if (idx === -1) return null;
    data[collection][idx] = { ...data[collection][idx], ...patch, updated_at: new Date().toISOString() };
    persist();
    return data[collection][idx];
  },
  remove(collection, id) {
    const idx = data[collection].findIndex(i => i.id === id);
    if (idx === -1) return false;
    data[collection].splice(idx, 1);
    persist();
    return true;
  },
  find(collection, id) { return data[collection].find(i => i.id === id) || null; }
};
