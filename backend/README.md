# Backend - API FastAPI

API REST pour la simulation de gestion de réservoir d'eau.

## Installation

```bash
# Créer un environnement virtuel
python -m venv venv

# Activer l'environnement virtuel
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Installer les dépendances
pip install -r requirements.txt
```

## Configuration

Créez un fichier `.env` à la racine du dossier `backend` avec le contenu suivant:

```
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=reservoir_db
ENVIRONMENT=development
```

## Démarrage

```bash
# Démarrer le serveur de développement
python -m uvicorn main:app --reload --port 8000
```

L'API sera accessible sur `http://localhost:8000`

## Documentation API

Une fois le serveur démarré, accédez à:
- Documentation interactive: `http://localhost:8000/docs`
- Documentation alternative: `http://localhost:8000/redoc`

## Structure

```
backend/
├── app/
│   ├── api/          # Routes API
│   ├── database/     # Configuration MongoDB
│   ├── models/       # Modèles de données
│   └── services/     # Logique métier
├── main.py          # Point d'entrée
└── requirements.txt # Dépendances
```

