# 🧪 Chimica — Gestion des Produits Chimiques

**Plateforme moderne de gestion d’inventaire chimique pour laboratoires universitaires & industriels — Sousse, Tunisie.**

> Inventaire temps réel • Alertes stock & péremption • Pictogrammes GHS • Traçabilité FDS • Mouvements E/S • Rôles & HSE

![Chimica](https://img.shields.io/badge/Stack-React%20%2B%20Node.js-teal) ![License](https://img.shields.io/badge/License-MIT-slate)

---

## ✨ Fonctionnalités

- **Tableau de bord** : KPIs, valeur du stock, évolution mensuelle, répartition par famille, derniers mouvements
- **Inventaire** : CRUD complet, recherche instantanée, filtres famille/danger, pagination, GHS, emplacements, lots
- **Alertes automatiques** : stock critique, péremption ≤30j, produits périmés
- **Mouvements** : entrées/sorties avec motif, utilisateur, historique par produit
- **Auth** : JWT, rôles `admin / technicien / magasinier`, bcrypt
- **Stock hybride** : PostgreSQL si `DATABASE_URL` défini, sinon mémoire persistée en `backend/data.json` (zéro config pour la démo)
- **UI premium** : Tailwind, glassmorphism, responsive, dark-ready, framer-motion, recharts, sonner

---

## 🚀 Démarrage rapide

### Prérequis
- Node.js 18+ 
- PostgreSQL (optionnel — la démo fonctionne sans)

### 1) Backend
```bash
cd backend
npm install
cp .env.example .env   # optionnel : renseigner DATABASE_URL pour Postgres
npm start              # http://localhost:5000  •  /api/health
# dev : npm run dev
```

Par défaut l’API tourne en **mode mémoire** avec 8 produits de démo.

**Comptes de démo :**
- `admin@chimica.tn / admin123` (admin)
- `fatma@chimica.tn / admin123` (technicien)

### 2) Frontend
```bash
cd frontend
npm install
npm run dev            # http://localhost:5173 (proxy /api → 5000)
```

### 3) Avec Docker (Postgres inclus)
```bash
docker compose up --build
# frontend http://localhost:5173
# backend  http://localhost:5000/api/health
```

---

## 🔧 Configuration

**`backend/.env`**
```
PORT=5000
JWT_SECRET=changez_ce_secret_en_production
DATABASE_URL=postgres://user:password@localhost:5432/chimica   # optionnel
FRONTEND_URL=http://localhost:5173
```

Si `DATABASE_URL` est vide ou injoignable, le backend bascule automatiquement en mode mémoire.

---

## 📡 API

| Méthode | Route | Description |
|---|---|---|
| `POST` | `/api/auth/login` | Connexion |
| `POST` | `/api/auth/register` | Création compte |
| `GET` | `/api/produits` | Liste + filtres `search,famille,danger,sort,order,page,limit` |
| `GET` | `/api/produits/meta/familles` | Familles & dangers distincts |
| `GET` | `/api/produits/alerts` | Alertes stock & péremption |
| `GET` | `/api/produits/:id` | Détail + mouvements |
| `POST` | `/api/produits` | Création (auth) |
| `PUT` | `/api/produits/:id` | Mise à jour (auth) |
| `DELETE` | `/api/produits/:id` | Suppression (auth) |
| `POST` | `/api/produits/:id/mouvement` | Entrée/sortie stock |
| `GET` | `/api/mouvements` | Historique global |
| `GET` | `/api/dashboard` | KPIs & graphiques |
| `GET` | `/api/users` | Équipe |
| `GET` | `/api/health` | Healthcheck |

---

## 🗂️ Structure

```
backend/
  src/
    server.js, app.js
    config/db.js          # Postgres + fallback mémoire
    utils/store.js        # Store hybride + seed (8 produits)
    middleware/auth.js
    routes/ (auth, produits, dashboard, mouvements, users)
frontend/
  src/
    components/Layout.jsx, UI.jsx
    pages/ (Login, Register, Dashboard, Produits, Mouvements, Equipe, Parametres)
    services/api.js
    hooks/useAuth.jsx
```

---

## 🎨 Design

- Palette : teal/cyan, amber, slates, glassmorphism
- Typo : Inter + Plus Jakarta Sans
- Icônes : lucide-react • Charts : recharts • Animations : framer-motion

---

## 📄 Licence

MIT — Fait avec ❤️ à Sousse, Tunisie.
