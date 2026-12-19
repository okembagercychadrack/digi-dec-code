# DIGIGED — Gestion des agents

Application interne de **DIGIGED** pour la digitalisation et la numérisation des archives : enregistrement des agents, génération automatique de badges professionnels avec QR code et export en masse.

## Stack technique

| Technologie | Utilisation |
|---|---|
| Next.js 16 | Framework Web |
| PostgreSQL | Base de données |
| Prisma 7 | ORM |
| Tailwind CSS v4 | Interface |
| UploadThing | Hébergement des photos |
| QRCode | Génération des QR codes |

## Installation

```bash
npm install
cp .env.example .env
```

Configure les variables d'environnement dans `.env` :

```env
DATABASE_URL="postgresql://user:password@localhost:5432/digi_db"
UPLOADTHING_TOKEN=""
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

Pour `UPLOADTHING_TOKEN`, copie le token complet fourni dans les paramètres de
l'application UploadThing. Ne mets pas uniquement la clé API `sk_live_...` :
le token doit être au format encodé attendu par UploadThing.

Applique les migrations :

```bash
npx prisma migrate deploy
```

Lance le projet :

```bash
npm run dev
```

Application accessible sur http://localhost:3000.

## Fonctionnalités

- Tableau de bord avec statistiques des agents.
- Gestion des agents : création, modification, recherche et suppression.
- Génération de badges professionnels.
- QR codes individuels.
- Vérification publique de la validité des badges.
- Export ZIP des QR codes.
- Impression des badges au format CR80.
- API REST pour les intégrations externes.

## Scripts disponibles

```bash
npm run dev
npm run build
npm run lint
npm run db:seed
npm run db:migrate
npm run db:studio
npm run db:reset
```

## Structure du projet

```text
app/
  (app)/
  agents/
  api/
  verify/
components/
lib/
prisma/
public/
```

## Déploiement

Le projet est destiné à être déployé sur Netlify avec une base PostgreSQL accessible à distance.

Dans Netlify, importe le dépôt GitHub et laisse la détection Next.js configurer le build (`npm run build`). Ajoute ces variables dans les paramètres du site avant le premier déploiement :

- `DATABASE_URL` : URL de la base PostgreSQL hébergée (jamais `localhost`).
- `UPLOADTHING_TOKEN` : token complet de l'application UploadThing.
- `NEXT_PUBLIC_APP_URL` : URL publique du site Netlify, par exemple `https://digi-code2.netlify.app` (jamais `localhost`).

Avant le premier déploiement, applique les migrations sur la base hébergée avec `npx prisma migrate deploy`, en utilisant son URL de connexion. Ne lance pas `prisma migrate dev` sur la base de production.

La base PostgreSQL locale et la base hébergée sur Netlify sont séparées : les agents créés en local ne sont pas automatiquement copiés en production. En production, crée les agents sur le site Netlify ou migre les données explicitement avant de générer leurs QR codes.

Variables importantes en production :

- DATABASE_URL
- UPLOADTHING_TOKEN
- NEXT_PUBLIC_APP_URL

Les migrations de production sont appliquées avec :

```bash
npx prisma migrate deploy
```
