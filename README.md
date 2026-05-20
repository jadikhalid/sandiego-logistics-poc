# PoC E-commerce & Logistique San Diego

Monorepo : backoffice Next.js, API Express, base PostgreSQL (Prisma), recherche vectorielle (OpenAI + Pinecone).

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
