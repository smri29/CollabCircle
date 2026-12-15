# CollabCircle

CollabCircle is a two-app workspace for the public CollabCircle website and its
server-side platform services.

CollabCircle is being developed as a two-app workspace for a public-facing organization website that is growing from a research-led foundation toward a broader engineering and impact-focused platform.

The repository currently contains:

- `backend/`: NestJS API
- `frontend/`: Next.js web application

Development is happening incrementally, with the frontend being built first and the backend wired in afterward through structured API and database work.

## Current Status

- The frontend is actively developed and already includes the public website structure for:
  - company-level pages
  - the Research Wing
  - the Engineering Hub
  - careers / recruitment
  - FAQ, legal, and founder-facing pages
- The frontend is built with Next.js App Router, TypeScript, reusable components, and typed local content files.
- The current frontend is still largely static/content-driven and is not yet connected to a live backend or database.
- The backend provides health, authentication, eLearn, and the server-side Boloy
  AI gateway.
- PostgreSQL has been chosen as the future primary database for the project.

## Database Direction

CollabCircle will use PostgreSQL for its backend data layer.

This choice fits the domain the website is growing into, including:

- team and founder records
- research projects and publications
- recruitment/application workflows
- structured admin-managed content

PostgreSQL is preferred over a NoSQL-first approach because CollabCircle's future data model is expected to be strongly relational, structured, and workflow-oriented.

## Project Structure

```text
CollabCircle/
|-- backend/
|-- frontend/
|-- .gitignore
`-- README.md
```

## Frontend Overview

The frontend currently represents the most complete part of the project.

It is a branded, multi-section public website that currently includes:

- Landing / company homepage
- About and About Us pages
- Contact page
- FAQ
- Founders' Corner
- Career / Join Us flows
- Research Wing pages:
  - home
  - research
  - publications
  - projects
  - team
  - policy
  - collaborations
- Engineering Hub pages:
  - home
  - solutions and services
  - clients
  - technologies
  - team
  - policy
  - roadmap

At the moment, most of this content is served from typed local data files in the frontend codebase. Those content models will later be migrated into backend-managed PostgreSQL-backed entities.

## Backend Overview

The backend is currently in an early scaffold stage using NestJS.

Backend responsibilities include:

- exposing public content APIs
- managing structured records for team members, founders, projects, and publications
- supporting future recruitment/application handling
- providing the data layer that will replace hardcoded frontend content over time
- proxying authenticated, rate-limited Boloy requests without exposing provider
  credentials to the browser

## Boloy AI integration

The floating assistant is branded Boloy. The browser only calls the CollabCircle
backend; it never calls Boloy directly and never receives the internal Boloy
token or provider credentials.

```text
Next.js browser -> NestJS /api/boloy/* -> https://boloy.onrender.com
```

The backend exposes:

- `POST /api/boloy/chat`
- `POST /api/boloy/chat/stream`
- `GET /api/boloy/health`
- `GET /api/boloy/ready`

Configure these server-only variables in `backend/.env` or the deployment
provider. Do not put the token in `frontend/.env.local` or any `NEXT_PUBLIC_*`
variable:

```dotenv
BOLOY_BASE_URL=https://boloy.onrender.com
BOLOY_INTERNAL_TOKEN=replace-with-server-only-token
BOLOY_ORGANIZATION_ID=collabcircle
BOLOY_TIMEOUT_MS=120000
FRONTEND_ORIGINS=http://localhost:3000,https://your-frontend.example
```

The client stores anonymous conversation messages locally in the browser. The
backend does not persist chat history, and no public upload route is exposed.
The streaming route forwards upstream SSE data, supports cancellation in the
browser, and the client falls back to the normal chat route if streaming is
unavailable. A cold-start message is shown while the provider wakes up.

Before production deployment, configure the token in the hosting secret store,
restrict `FRONTEND_ORIGINS` to trusted origins, verify `/api/boloy/health` and
`/api/boloy/ready`, and rotate the token if it is ever exposed. Boloy knowledge
base document ingestion remains an operator-side task; this public website does
not expose document upload or deletion controls.

## Backend Setup

Run these commands from `backend/`:

```bash
npm install
npm run start:dev
```

Useful backend commands:

```bash
npm run build
npm run test
npm run test:e2e
```

Current backend state:

- NestJS, Prisma, authentication, eLearn, health, and Boloy modules are present
- database-backed eLearn and authentication flows are available
- Boloy credentials stay server-side

## Frontend Setup

Run these commands from `frontend/`:

```bash
npm install
npm run dev
```

Useful frontend commands:

```bash
npm run build
npm run lint
npm run start
```

Current frontend state:

- production build passes
- lint passes
- routes are statically generated at build time
- most content is currently local and not yet fetched from backend APIs

## Environment Files

- `backend/.env`: local backend secrets and runtime configuration
- `backend/.env.example`: backend environment template
- `frontend/.env.local`: local frontend environment values
- `frontend/.env.example`: frontend environment template

## Collaboration Approach

The project will be developed in small iterations. Each completed step can be reviewed, committed, and pushed before the next one begins.

The current implementation order is:

1. Complete and stabilize the frontend experience
2. Design the backend modules around the frontend's real content model
3. Integrate PostgreSQL into the NestJS backend
4. Replace hardcoded frontend content with backend-powered data progressively
