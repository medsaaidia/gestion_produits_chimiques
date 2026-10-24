import dotenv from 'dotenv';
dotenv.config();
import app from './app.js';
import { initDB } from './config/db.js';
import './utils/store.js'; // charge les données par défaut

const PORT = process.env.PORT || 5000;

await initDB();

app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🧪 Chimica API démarrée`);
  console.log(`   → http://localhost:${PORT}`);
  console.log(`   → health: http://localhost:${PORT}/api/health`);
  console.log(`   Mode: ${process.env.DATABASE_URL ? 'PostgreSQL' : 'Mémoire (persisté en data.json)'}`);
});
