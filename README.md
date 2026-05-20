# PoC E-commerce & Logistique San Diego

> **PoC d’interconnexion logistique** entre boutique en ligne et entrepôts (hub San Diego) : stocks multi-sites, prévisions de demande par IA et recherche sémantique (RAG) sur la documentation technique.

Monorepo **Next.js** (backoffice) · **Express** (API) · **PostgreSQL / Prisma** · **OpenAI** · **Pinecone** · **Docker**

## Structure

```
apps/
  core-backend/     # API Express (port 4000)
  web-backoffice/   # Next.js App Router (port 3000)
packages/
  database/         # Prisma schema & client partagé
```

## Prérequis

- Node.js 20+
- Docker (PostgreSQL + Redis)

## Démarrage rapide

```bash
# Infrastructure
docker compose up -d

# Base de données
cd packages/database
cp .env.example .env   # adapter DATABASE_URL
npm install
npx prisma migrate deploy
npx prisma generate

# API
cd ../../apps/core-backend
cp .env.example .env     # OPENAI, PINECONE, PORT
npm install
npm run dev

# Front
cd ../web-backoffice
npm install
npm run dev
```

- API : http://localhost:4000
- Backoffice : http://localhost:3000
- Recherche RAG : http://localhost:3000/search

## Variables d'environnement

Voir les fichiers `.env.example` dans `packages/database` et `apps/core-backend`. Ne jamais committer les fichiers `.env`.
