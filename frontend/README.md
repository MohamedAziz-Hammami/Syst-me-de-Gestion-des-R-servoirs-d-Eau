# Frontend - React + TypeScript

Interface utilisateur moderne pour la simulation de réservoir d'eau.

## Installation

```bash
# Installer les dépendances
npm install
```

## Configuration

Créez un fichier `.env` à la racine du dossier `frontend` (optionnel):

```
VITE_API_URL=http://localhost:8000
```

## Démarrage

```bash
# Démarrer le serveur de développement
npm run dev
```

L'application sera accessible sur `http://localhost:5173`

## Build pour production

```bash
npm run build
```

Les fichiers compilés seront dans le dossier `dist/`

## Structure

```
frontend/
├── src/
│   ├── components/   # Composants React
│   ├── services/     # Services API
│   ├── types/        # Types TypeScript
│   ├── App.tsx       # Composant principal
│   └── main.tsx      # Point d'entrée
├── package.json
└── vite.config.ts
```

