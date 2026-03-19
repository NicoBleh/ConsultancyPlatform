# Platform Architecture

## Changelog

| Version | Description |
|---------|-------------|
| v0.1 | Initial architecture — core components |
| v0.2 | Stack defined — Next.js, Fastify, MongoDB, Vercel |
| v0.3 | Apollo GraphQL added — Apollo Server + Apollo Client |
| v0.4 | Multi-portal — Client, Consultancy, Admin portals · shared backend · shared DB |

---

## v0.4 — Current

```mermaid
graph TD

  %% Users
  CL([Client])
  CO([Consultancy])
  AD([Admin])

  %% Portals
  subgraph Vercel ["Vercel · three Next.js deployments"]
    CP["Client portal\nNext.js · Apollo Client"]
    COP["Consultancy portal\nNext.js · Apollo Client"]
    AP["Admin portal\nNext.js · Apollo Client"]
    CDN["Vercel CDN + Edge\nStatic assets · TLS · routing"]
  end

  %% Auth
  AUTH["Auth\nClerk · JWT · roles"]

  %% API
  API["Shared GraphQL API\nFastify · Apollo Server · role-based resolver auth"]

  %% Schema
  SCHEMA["GraphQL schema\nTypes · resolvers · Mongoose · scoped queries"]

  %% Data
  DB[("MongoDB Atlas\nSingle DB · all roles · Mongoose")]
  CACHE["Cache\nUpstash Redis · per-role TTL"]

  %% Flow
  CL -->|HTTPS| CP
  CO -->|HTTPS| COP
  AD -->|HTTPS| AP

  CP --> CDN
  COP --> CDN
  AP --> CDN

  CDN -->|GraphQL| API

  AUTH -->|JWT + role claim| API

  API --> SCHEMA

  SCHEMA --> DB
  SCHEMA --> CACHE

  %% Styles
  classDef portal fill:#AFA9EC,stroke:#534AB7,stroke-width:0.5px,color:#26215C
  classDef infra fill:#5DCAA5,stroke:#0F6E56,stroke-width:0.5px,color:#04342C
  classDef data fill:#F0997B,stroke:#993C1D,stroke-width:0.5px,color:#4A1B0C
  classDef cache fill:#EF9F27,stroke:#854F0B,stroke-width:0.5px,color:#412402
  classDef auth fill:#85B7EB,stroke:#185FA5,stroke-width:0.5px,color:#042C53
  classDef user fill:#B4B2A9,stroke:#5F5E5A,stroke-width:0.5px,color:#2C2C2A

  class CP,COP,AP portal
  class CDN,API,SCHEMA infra
  class DB data
  class CACHE cache
  class AUTH auth
  class CL,CO,AD user
```

---

## v0.3 — Apollo GraphQL added

```mermaid
graph TD
  USER([User / browser])

  subgraph Vercel ["Vercel"]
    CDN["Vercel CDN + Edge\nStatic assets · edge caching"]
    FE["Frontend\nReact · Next.js · Apollo Client"]
    API["Backend API\nNode.js · Fastify · Apollo Server"]
    SCHEMA["GraphQL schema\nTypes · resolvers · Mongoose"]
  end

  AUTH["Auth\nClerk / NextAuth"]
  DB[("MongoDB Atlas\nManaged DB · Mongoose ODM")]
  CACHE["Cache\nUpstash Redis · query caching"]

  USER -->|HTTPS| CDN
  CDN --> FE
  CDN --> API
  FE -->|GraphQL| API
  API --> SCHEMA
  API --> AUTH
  SCHEMA --> DB
  SCHEMA --> CACHE

  classDef portal fill:#AFA9EC,stroke:#534AB7,stroke-width:0.5px,color:#26215C
  classDef infra fill:#5DCAA5,stroke:#0F6E56,stroke-width:0.5px,color:#04342C
  classDef data fill:#F0997B,stroke:#993C1D,stroke-width:0.5px,color:#4A1B0C
  classDef cache fill:#EF9F27,stroke:#854F0B,stroke-width:0.5px,color:#412402
  classDef auth fill:#85B7EB,stroke:#185FA5,stroke-width:0.5px,color:#042C53
  classDef user fill:#B4B2A9,stroke:#5F5E5A,stroke-width:0.5px,color:#2C2C2A

  class FE portal
  class CDN,API,SCHEMA infra
  class DB data
  class CACHE cache
  class AUTH auth
  class USER user
```

---

## v0.2 — Stack defined

```mermaid
graph TD
  USER([User / browser])

  subgraph Vercel ["Vercel"]
    CDN["Vercel CDN + Edge\nStatic assets · edge caching"]
    FE["Frontend\nReact · Next.js · Tailwind CSS"]
    API["Backend API\nNode.js · Fastify · REST"]
  end

  AUTH["Auth\nClerk / NextAuth"]
  DB[("MongoDB Atlas\nManaged cloud DB")]
  CACHE["Cache\nUpstash Redis"]

  USER -->|HTTPS| CDN
  CDN --> FE
  CDN --> API
  FE -->|fetch| API
  API --> AUTH
  API --> DB
  API --> CACHE

  classDef portal fill:#AFA9EC,stroke:#534AB7,stroke-width:0.5px,color:#26215C
  classDef infra fill:#5DCAA5,stroke:#0F6E56,stroke-width:0.5px,color:#04342C
  classDef data fill:#F0997B,stroke:#993C1D,stroke-width:0.5px,color:#4A1B0C
  classDef cache fill:#EF9F27,stroke:#854F0B,stroke-width:0.5px,color:#412402
  classDef auth fill:#85B7EB,stroke:#185FA5,stroke-width:0.5px,color:#042C53
  classDef user fill:#B4B2A9,stroke:#5F5E5A,stroke-width:0.5px,color:#2C2C2A

  class FE portal
  class CDN,API infra
  class DB data
  class CACHE cache
  class AUTH auth
  class USER user
```

---

## v0.1 — Initial architecture

```mermaid
graph TD
  USER([User / browser])
  CDN["CDN\nStatic assets"]
  LB["Load balancer\nTLS termination · routing"]
  FE["Frontend\nReact / Vue / static SPA"]
  API["Backend API\nBusiness logic · REST / GraphQL"]
  DB[("Primary database\nPostgreSQL / MySQL")]
  CACHE["Cache\nRedis / Memcached"]

  USER -->|HTTPS| CDN
  CDN --> LB
  LB --> FE
  LB --> API
  FE -->|API calls| API
  API --> DB
  API --> CACHE

  classDef portal fill:#AFA9EC,stroke:#534AB7,stroke-width:0.5px,color:#26215C
  classDef infra fill:#5DCAA5,stroke:#0F6E56,stroke-width:0.5px,color:#04342C
  classDef data fill:#F0997B,stroke:#993C1D,stroke-width:0.5px,color:#4A1B0C
  classDef cache fill:#EF9F27,stroke:#854F0B,stroke-width:0.5px,color:#412402
  classDef user fill:#B4B2A9,stroke:#5F5E5A,stroke-width:0.5px,color:#2C2C2A

  class FE portal
  class CDN,LB,API infra
  class DB data
  class CACHE cache
  class USER user
```
