import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();

let pool = null;
let useMemory = false;

export async function initDB() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.log('⚠️  DATABASE_URL non défini → mode mémoire (JSON) activé');
    useMemory = true;
    return null;
  }
  try {
    pool = new pg.Pool({ connectionString: url });
    await pool.query('SELECT 1');
    console.log('✅ PostgreSQL connecté');

    // Création automatique des tables si elles n'existent pas
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY,
        nom TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'technicien',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS produits (
        id UUID PRIMARY KEY,
        nom TEXT NOT NULL,
        formule TEXT,
        cas TEXT,
        famille TEXT,
        quantite NUMERIC NOT NULL DEFAULT 0,
        unite TEXT NOT NULL DEFAULT 'L',
        seuil_alerte NUMERIC DEFAULT 5,
        emplacement TEXT,
        fournisseur TEXT,
        date_peremption DATE,
        date_reception DATE,
        classe_danger TEXT,
        pictogrammes TEXT[],
        sds_url TEXT,
        prix_unitaire NUMERIC DEFAULT 0,
        lot TEXT,
        notes TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS mouvements (
        id UUID PRIMARY KEY,
        produit_id UUID REFERENCES produits(id) ON DELETE CASCADE,
        type TEXT NOT NULL,
        quantite NUMERIC NOT NULL,
        motif TEXT,
        utilisateur TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    return pool;
  } catch (e) {
    console.log('⚠️  PostgreSQL indisponible (' + e.message + ') → mode mémoire activé');
    useMemory = true;
    pool = null;
    return null;
  }
}

export function getPool() { return pool; }
export function isMemoryMode() { return useMemory; }
