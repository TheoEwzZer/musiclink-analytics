# MusicLink Analytics

Mini-application full-stack permettant de créer des pages publiques "Linktree musical" à partir d'une recherche Spotify, avec enrichissement multi-plateformes (Apple Music, Deezer, YouTube, SoundCloud) via Soundcharts et suivi des performances (vues + clics) sous forme d'un rapport analytics.

Réalisée pour le test technique Base for Music.

---

## Aperçu

Trois écrans résument l'expérience : le dashboard de gestion du catalogue, la page publique consommée par les fans et le rapport analytics par MusicLink.

| Écran                                                                                                                                         | Description                                        |
| --------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Dashboard - liste des MusicLinks avec `totalViews` / `totalClicks` agrégés et modal de création depuis une recherche Spotify.                 | ![Dashboard](docs/screenshots/dashboard.png)       |
| Page publique - rendu type "Linktree musical" : cover, titre, artiste, boutons par plateforme. Page trackée (`page_view` + `platform_click`). | ![Page publique](docs/screenshots/public-link.png) |
| Rapport analytics - KPI (vues, clics, CTR), répartition des clics par plateforme et série quotidienne sur 30 jours via Recharts.              | ![Report](docs/screenshots/report.png)             |

---

## 1. Installation et lancement

### Prérequis

- Node.js ≥ 20
- npm ≥ 10

### Démarrage rapide

```bash
# 1. Cloner et installer toutes les dépendances du monorepo
npm install

# 2. Copier le fichier d'environnement (les valeurs vides activent le mock)
cp .env.example .env

# 3. Lancer backend + frontend en parallèle
npm run dev
```

- Backend : http://localhost:3000 (healthcheck -> `GET /api/health`)
- Frontend : http://localhost:5173 (proxy automatique `/api` -> backend)

Sans aucune clé d'API, l'application est immédiatement testable grâce au système de fallback mock.

### Scripts utiles

| Commande            | Effet                                                    |
| ------------------- | -------------------------------------------------------- |
| `npm run dev`       | Lance backend + frontend en parallèle via `concurrently` |
| `npm run test`      | Exécute les tests Vitest backend (12 tests)              |
| `npm run typecheck` | Vérifie le typage TypeScript sur tous les workspaces     |
| `npm run build`     | Build de production frontend + backend                   |

---

## 2. Architecture

### Monorepo npm workspaces

```
musiclink-analytics/
├── apps/
│   ├── backend/             # API Fastify + Kysely/SQLite
│   └── frontend/            # SPA Vite + React
└── packages/
    └── shared/              # types TS + schémas Zod partagés
```

Les types et schémas Zod du package `@musiclink/shared` sont importés en source par le backend et le frontend sans étape de build intermédiaire.

### Backend

```
apps/backend/src/
├── config/env.ts        # parsing .env via Zod
├── db/
│   ├── client.ts        # Kysely + better-sqlite3
│   ├── schema.ts        # interface Database
│   ├── migrator.ts      # exécution auto au boot
│   └── migrations/001_init.ts
├── routes/              # endpoints HTTP
├── services/            # logique métier + clients externes
│   ├── spotify.ts       # 3 modes : static_token / client_credentials / mock
│   ├── soundcharts.ts   # live sandbox avec mapping des identifiants
│   ├── musicLinks.ts    # CRUD + agrégation list
│   └── analytics.ts     # report : totals, CTR, séries continues 30j
└── tests/               # Vitest
```

### Frontend

```
apps/frontend/src/
├── api/                 # client fetch typé + hooks TanStack Query
├── components/          # composants Mantine
│   └── analytics/       # KPI cards + charts Recharts
├── hooks/
│   ├── useTrackPageView.ts   # anti-double-comptage
│   └── useDocumentTitle.ts   # titre d'onglet auto sur la page publique
├── lib/                 # mapping plateformes + formatters
└── pages/
    ├── DashboardPage.tsx     # liste + modal de création
    ├── PublicLinkPage.tsx    # "Linktree musical" avec tracking
    └── ReportPage.tsx        # KPI + charts Recharts
```

### Modèle de données

#### Table music_links

Stocke les liens musicaux principaux.

| Champ           | Type              | Description          |
| --------------- | ----------------- | -------------------- |
| `id`            | `nanoid`          | Identifiant unique   |
| `title`         | `string`          | Titre du morceau     |
| `artist`        | `string`          | Artiste              |
| `coverUrl`      | `string`          | Image de couverture  |
| `spotifyUrl`    | `string`          | Lien Spotify         |
| `appleMusicUrl` | `string`          | Lien Apple Music     |
| `deezerUrl`     | `string`          | Lien Deezer          |
| `youtubeUrl`    | `string`          | Lien YouTube         |
| `soundcloudUrl` | `string`          | Lien SoundCloud      |
| `createdAt`     | `ISO 8601 string` | Date de création     |
| `updatedAt`     | `ISO 8601 string` | Dernière mise à jour |

#### Table `music_link_events`

Stocke les événements d'interaction.

| Champ         | Type              | Description                                  |
| ------------- | ----------------- | -------------------------------------------- |
| `id`          | `string / uuid`   | Identifiant unique                           |
| `musicLinkId` | `string (FK)`     | Référence vers `music_links.id`              |
| `eventType`   | `enum`            | `page_view` / `platform_click`               |
| `platform`    | `string?`         | Plateforme (obligatoire si `platform_click`) |
| `metadata`    | `JSON`            | Données libres                               |
| `createdAt`   | `ISO 8601 string` | Date de l'événement                          |

Contraintes

- `musicLinkId` → foreign key (CASCADE delete)
- `eventType` → CHECK constraint :
  - `page_view`
  - `platform_click`

- `platform` :
  - `nullable`
  - requis si `eventType = platform_click`

Index sur `(musicLinkId)`, `(musicLinkId, eventType)` et `(createdAt)` pour accélérer les agrégations du rapport.

### Endpoints

| Méthode | URL                           | Description                                                                   |
| ------- | ----------------------------- | ----------------------------------------------------------------------------- |
| `GET`   | `/api/health`                 | Sanity check + modes externes (`spotifyMode`, `soundchartsMode`)              |
| `GET`   | `/api/music-links`            | Liste + `totalViews` / `totalClicks` agrégés (LEFT JOIN + GROUP BY, LIMIT 50) |
| `POST`  | `/api/music-links`            | Crée depuis `{ spotifyTrackId }` : fetch Spotify + Soundcharts                |
| `GET`   | `/api/music-links/:id`        | Détail brut                                                                   |
| `POST`  | `/api/music-links/:id/events` | Enregistre un event `{ eventType, platform?, metadata? }`                     |
| `GET`   | `/api/music-links/:id/report` | Totaux + CTR + clics/plateforme + série quotidienne 30j                       |
| `GET`   | `/api/search/spotify?query=`  | Recherche Spotify                                                             |

---

## 3. Stack technique

| Couche        | Outils                                                                               |
| ------------- | ------------------------------------------------------------------------------------ |
| Frontend      | Vite, React 18, TypeScript, Mantine v7, Recharts, React Router v6, TanStack Query v5 |
| Backend       | Node.js 20+, Fastify v4, TypeScript, Kysely, better-sqlite3, Zod                     |
| Tests         | Vitest (12 tests sur le backend)                                                     |
| Outillage     | Monorepo npm workspaces, `tsx` (dev), `tsup` (build), `concurrently`                 |
| APIs externes | Spotify (recherche tracks), Soundcharts (liens cross-plateformes)                    |

---

## 4. Choix techniques

Avant d'écrire la moindre ligne, j'ai listé pour chaque décision structurante les options réalistes puis tranché en fonction du scope (test technique pragmatique, livraison rapide, lecture facile) et de la stack attendue par Base for Music.

### 4.1 Framework backend - Fastify

| Option  | Avantages                                                                                                                                                                                               | Inconvénients                                                                                                                                                 |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fastify | Performant, TS-first natif, validation Zod via `fastify-type-provider-zod`, plugin system propre. Idéal pour livrer une API REST légère et bien typée en peu de temps sur le scope d'un test technique. | Écosystème moins large qu'Express, architecture moins structurée que NestJS dès qu'on grossit (pas de DI ni de découpage modules/controllers/services natif). |
| Express | Standard de l'industrie, ultra-connu, écosystème immense.                                                                                                                                               | Moins TS-first, validation et serialization à brancher à la main, perf inférieures.                                                                           |
| NestJS  | Stack utilisée chez Base for Music : framework structuré, TS-first, intègre nativement class-validator/Pipes, idéal pour une archi qui doit durer et être reprise en équipe.                            | Plus de boilerplate et une courbe d'apprentissage plus marquée, ce qui pèse sur un test technique court où l'enjeu est de livrer vite un périmètre limité.    |

J'ai choisi Fastify parce que c'est le bon compromis pour une API REST de 7 endpoints livrée dans le cadre d'un test technique : je profite d'un typage propre côté serveur et d'une validation Zod inline très expressive, sans payer le coût boilerplate de NestJS sur un périmètre aussi limité. Je sais que Base for Music tourne sur NestJS et c'est clairement le bon choix pour une codebase produit qui doit durer mais ici l'objectif était de montrer mes choix d'archi et la qualité du code livré dans un temps court, donc j'ai préféré garder un framework minimal et lisible plutôt que d'étaler une structure NestJS sur trois ressources.

### 4.2 Data-fetching frontend - TanStack Query

| Option                             | Avantages                                                                                                                                  | Inconvénients                                                                                                                              |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| TanStack Query                     | Cache, retry, états loading/error gérés automatiquement, invalidation déclarative, devtools. Standard React moderne pour le state serveur. | Une dépendance supplémentaire.                                                                                                             |
| `fetch` + `useState` / `useEffect` | Minimaliste, zéro dépendance.                                                                                                              | Très verbeux dès qu'on veut gérer cache + loading + retry + invalidation après mutation. Risque de bugs subtils (race conditions, fuites). |
| SWR                                | Alternative légère à TanStack Query, par Vercel.                                                                                           | API plus limitée (pas de mutations natives aussi riches), moins ergonomique pour les invalidations.                                        |

J'ai choisi TanStack Query parce que l'app a 3 surfaces de cache distinctes (liste dashboard, détail, rapport) qui doivent s'invalider mutuellement après une création de lien ou un tracking d'event. Coder ça à la main avec `useEffect` mène toujours à des incohérences (rafraîchir une liste après un POST, gérer les états loading partout, éviter les fetchs redondants en StrictMode). TanStack Query résout ça en 3 lignes par hook et les `Skeleton` Mantine s'enchaînent naturellement sur le `isLoading`.

### 4.3 Tests automatisés - Backend uniquement

| Option                   | Avantages                                                                    | Inconvénients                                                                                                                                             |
| ------------------------ | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tests backend uniquement | Vitest pour les endpoints critiques. Pragmatique vs scope du test technique. | Pas de safety net automatisée sur l'UI.                                                                                                                   |
| Aucun test               | Pas demandé dans le cahier des charges, gain de temps.                       | Régressions invisibles et le code analytics (CTR + remplissage des 30 jours) mérite une couverture.                                                       |
| Tests backend + frontend | Vitest backend + Vitest/Testing Library frontend. Plus complet.              | Surcoût important pour un test technique : setup MSW + jsdom + harness Mantine, peu de valeur ajoutée vu que l'UI est testable visuellement en 2 minutes. |

J'ai choisi les tests backend uniquement parce que c'est là que se trouvent les algorithmes à risque : agrégations SQL, calcul de CTR, fusion TS de la série 30 jours pour combler les jours sans event (sinon les graphes Recharts se cassent), validation Zod, anti-doublon à la création. 12 tests Vitest qui tournent en `<1s` sur une DB SQLite `:memory:`, isolation totale entre tests. Pour le frontend, un test manuel dans le navigateur couvre plus efficacement le rendu Mantine + Recharts qu'une suite jsdom à monter.

### 4.4 Authentification Spotify - Triple mode (Client Credentials / token statique / mock)

| Option                               | Avantages                                                                                                                                                                      | Inconvénients                                                                                                                            |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Supporter les deux + mock            | `SPOTIFY_CLIENT_ID` + `SECRET` -> Client Credentials avec auto-refresh. Sinon `SPOTIFY_ACCESS_TOKEN` -> utilisé directement. Sinon -> mock. Le `.env.example` liste les trois. | Légèrement plus de code dans `services/spotify.ts`.                                                                                      |
| Strict `SPOTIFY_ACCESS_TOKEN` + mock | Colle au sujet à 100%.                                                                                                                                                         | Un token Spotify expire en 1 h. Sans flow Client Credentials, le reviewer doit le régénérer manuellement à chaque session. UX décevante. |

J'ai choisi le triple mode parce que la mention de `SPOTIFY_ACCESS_TOKEN` dans le sujet décrit un cas usage simple (token static collé manuellement) mais en pratique les tokens Spotify expirent vite. Le flow Client Credentials est l'usage canonique de l'API Spotify pour des appels server-to-server et il s'auto-refresh dans `services/spotify.ts` (cache mémoire avec refresh à T-60s). Si le reviewer préfère le cas du sujet (token statique), il fonctionne aussi. Si rien n'est fourni, le mock prend le relai. Trois portes d'entrée, zéro friction pour évaluer l'app.

### 4.5 Décisions secondaires (sans questions explicites mais structurantes)

- Anti-double-comptage des `page_view` (Défense en profondeur) : Implémenté de manière robuste côté Backend. Une Map en mémoire stocke l'association IP + musicLinkId avec un TTL de 30 secondes. Si la même IP déclenche une vue dans ce délai, l'événement est ignoré silencieusement. En complément, le frontend utilise le hook `useTrackPageView` (avec sessionStorage) pour bloquer les événements redondants liés au `StrictMode` de React, évitant ainsi des appels réseau inutiles.
- Série temporelle 30 jours continue : la requête SQL ne renvoie que les jours avec ≥ 1 event ; côté TS on génère un tableau continu de 30 dates et on remplit les trous avec `{ views: 0, clicks: 0 }`. Recharts dispose donc toujours de 30 points -> pas de courbes cassées.
- Hook `useDocumentTitle` sur la page publique uniquement : titre d'onglet auto = `"Titre - Artiste"`, restauré au démontage pour ne pas polluer le dashboard et le rapport.

---

## 5. UX - états de chargement, erreurs, tracking

- Loading : `<Skeleton />` Mantine pour les cards du dashboard, les KPI et les charts. Spinner inline dans la barre de recherche Spotify (debounce 300ms).
- Erreurs : Un composant ErrorBoundary englobe l'application pour capturer et afficher gracieusement les crashs React inattendus. Pour les requêtes API, une `<Alert color="red" />` Mantine propose un bouton "Réessayer" qui appelle `refetch()` de TanStack Query. Les erreurs Zod du backend remontent leur message lisible au client.
- Empty states : composant `EmptyState` dédié (dashboard vide -> CTA pour créer).
- Notifications : `@mantine/notifications` confirme la création d'un MusicLink ou signale l'erreur.
- Tracking `page_view` : déclenché au mount de la page publique, garde-fou sessionStorage 30s pour éviter le double-fire StrictMode + refresh rapide.
- Tracking `platform_click` : déclenché juste avant l'ouverture du lien (`<a target="_blank">` natif, donc même si le tracking échoue l'utilisateur arrive bien sur la plateforme).
- Page publique : le design s'inspire fortement de l'esthétique de Base for Music.

---

## 6. Tests

```bash
npm run test
```

### Détail des 12 tests

- `musicLinks.test.ts` - CRUD, validation Zod, anti-doublon sur création, comptage vues/clics dans la liste, refus d'un `platform_click` sans `platform`.
- `report.test.ts` - totaux, CTR, breakdown plateforme, série temporelle de longueur 30, 404 sur id inconnue.
- `search.test.ts` - recherche mock filtrée par titre, 400 si query manquante.
- `analytics.test.ts` - `buildContinuousSeries` : 30 points consécutifs et remplissage correct des trous.

Chaque test ouvre une DB SQLite `:memory:` fraîche - isolation totale entre tests, aucun fichier sur disque.

---

## 7. Limites connues

- Pas d'authentification utilisateur : conforme au sujet. Toute personne avec l'URL d'un MusicLink peut le consulter et générer des events.
- Pas de rate-limiting global : un attaquant pourrait surcharger l'API. En production, ajouter `@fastify/rate-limit` pour limiter le nombre d'appels par IP de façon globale.
- Pas de véritable pagination sur le Dashboard : L'endpoint `/api/music-links` est limité en dur à 50 résultats pour protéger la mémoire, mais il n'y a pas de système d'offset/curseur pour naviguer dans la suite du catalogue.
- Pas de tests frontend : choix assumé mais une régression UI peut passer sans alerte CI.

---

## 8. Améliorations possibles avec plus de temps

- Modèle de données évolutif : Remplacer les colonnes en dur (`spotifyUrl`, `appleMusicUrl`...) par une table de relation `music_link_platforms` (ou une colonne de type JSON) pour ajouter de nouvelles plateformes sans nécessiter de migration de base de données.
- Fiabilisation des vues : Ajouter une notion de `sessionId` (ou un hash de l'IP/User-Agent) dans la table `music_link_events` pour éviter qu'un simple rafraîchissement de page ne fausse les métriques en comptant plusieurs vues pour le même utilisateur.
- Auth multi-tenant (Clerk / Auth.js) pour permettre à plusieurs artistes ou labels de gérer leur propre catalogue.
- Preview live à la création (cover + boutons) avant validation, avec réordonnancement des plateformes et toggle d'activation.
- A/B testing : variantes de couleurs / ordre des boutons, mesurées via le champ `metadata` des events.
- Géo + device : enrichir les events server-side (IP -> pays via lookup, parse User-Agent) pour découper le rapport par segment.
- Dashboard de comparaison : superposer plusieurs MusicLinks sur le même graphe (vue catalogue d'un artiste).
- Rate-limiting + anti-bot sur l'endpoint events pour fiabiliser les analytics.
- Déploiement : Dockerfile multi-stage + healthcheck, hébergement Fly.io / Railway pour le backend, Vercel / Netlify pour le frontend (rewrite `/api`).
- Observabilité : `pino-pretty` en dev, OpenTelemetry -> Grafana Cloud / Honeycomb en prod, métriques par endpoint.
- CI : GitHub Actions `npm run typecheck && npm run test && npm run build` à chaque PR + cache npm + cache Vitest.
- Tests frontend ciblés : Playwright sur les 3 parcours critiques (création, page publique, rapport) plutôt qu'une suite jsdom.
