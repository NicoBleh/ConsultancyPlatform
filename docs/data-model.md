# Data model

## Changelog

| Version | Description |
|---------|-------------|
| v0.5 | Added Service catalog — consultancy-owned reusable items selectable during offer creation; OfferItem gains serviceId back-reference |
| v0.4 | CONSULTANCY and CLIENT become organisations — many users per org; USER gets consultancyId/clientId FK; INVITE gets clientId FK |
| v0.3 | Added Invite — tracks pending invitations before a User doc exists |
| v0.2 | Added Offer — price calculation from services, with line items, before a project starts |
| v0.1 | Initial data model — core entities: User, Consultancy, Client, Project, Report, Recommendation, Invoice, Document, Message |

---

## v0.5 — Current

### Changes from v0.4

- Added `SERVICE` entity: a consultancy-owned catalog of reusable services with a default unit price. Users select from this catalog when building an offer.
- `OFFER_ITEM` gains a nullable `serviceId` FK pointing back to the source catalog item. All other fields (`name`, `unitPrice`, etc.) are copied as a snapshot at offer creation time — later edits to the `Service` do not affect existing offers.

---

## v0.4

### Changes from v0.3

- `CONSULTANCY` and `CLIENT` are now **organisations**, not 1:1 user profiles. A consultancy can have many consultant users; a client company can have many employee users.
- `USER` gains `consultancyId` and `clientId` FKs to express org membership.
- `CONSULTANCY` drops `userId`; `CLIENT` drops `userId`.
- `INVITE` gains `clientId` FK — used when a consultancy invites a client employee.
- Invite flows clarified: admins invite consultancy users; consultancies invite client employees.

---

## v0.3

### Changes from v0.2

- Added `INVITE` entity: tracks a pending invitation after the admin sends it via Clerk, before the user accepts and a `User` doc is created.

---

## v0.2

### Changes from v0.1

- Added `OFFER` entity: a consultancy-authored price proposal for a client, composed of service line items with a computed total. An accepted offer can be converted into a `PROJECT`.

---

## v0.1

### Design decisions (v0.2)

- **`SERVICE` is a catalog, not a deliverable.** It stores reusable service definitions with a default price. At offer creation, the selected service's values are copied into an `OfferItem` snapshot — `serviceId` is kept only for traceability. Changing a service's price never mutates existing offers.
- **`INVITE` bridges the gap between sending an invite and the user accepting it.** A `User` doc cannot be created until Clerk assigns a `clerkId`, which only happens on acceptance. `INVITE` lets the UI show pending invitations and allows revoking them before acceptance. On `user.created` webhook, the matching `INVITE` is marked `accepted`.
- **`OFFER` precedes a `PROJECT`.** The consultancy drafts an offer for a client listing services and prices. Once accepted, it can be linked to a project. `projectId` is optional — set only after conversion.
- **Line items are embedded.** `OfferItem` is not a top-level collection; it's an embedded sub-document array inside `OFFER`. The list of services is always read/written as a unit.
- **`OfferItem.type` is a promise, not a deliverable.** A line item of type `report` means "we will deliver a report" — it is not the report itself. The actual `Report`/`Recommendation`/`Document` is created inside the `Project` once work begins.
- **`totalAmount` is derived.** Computed from `items[].subtotal` at the application layer, stored for query efficiency.

### Design decisions (v0.1)

- **`USER` is the identity root.** Every person in the system has a single `User` document linked to their Clerk ID. The `role` field drives portal routing and resolver access. `USER` belongs to either a `CONSULTANCY` or a `CLIENT` organisation via `consultancyId` / `clientId` FK — not the other way around.
- **`PROJECT` is the central entity.** The unit of work a Consultancy delivers to a Client. All child entities — reports, recommendations, invoices, documents, messages — belong to a project. Access to a project grants access to its children.
- **`REPORT` vs `RECOMMENDATION`.** Reports are narrative deliverables (published documents). Recommendations are discrete, actionable items with a priority and a status that a Client can accept or dismiss.
- **`MESSAGE` is project-scoped.** Messages live inside projects, keeping communication contextual and access control simple.

### Open questions

- Does `DOCUMENT` need versioning?
- Does `INVOICE` need line items?
- Does `MESSAGE` need thread support?

---

### ERD

```mermaid
erDiagram
  USER {
    ObjectId _id PK
    string clerkId UK
    string email
    string name
    string role "client|consultancy|admin"
    ObjectId consultancyId FK "nullable — set if role=consultancy"
    ObjectId clientId FK "nullable — set if role=client"
    date createdAt
  }

  CONSULTANCY {
    ObjectId _id PK
    string companyName
    string industry
    string[] specialisms
    date createdAt
  }

  CLIENT {
    ObjectId _id PK
    ObjectId consultancyId FK
    string companyName
    string status "active|inactive"
    date onboardedAt
  }

  PROJECT {
    ObjectId _id PK
    ObjectId consultancyId FK
    ObjectId clientId FK
    string title
    string status "draft|active|complete"
    date startDate
    date endDate
  }

  REPORT {
    ObjectId _id PK
    ObjectId projectId FK
    ObjectId authorId FK
    string title
    string content
    string status "draft|published"
    date publishedAt
  }

  RECOMMENDATION {
    ObjectId _id PK
    ObjectId projectId FK
    ObjectId authorId FK
    string title
    string body
    string priority "low|medium|high"
    string status "open|accepted|dismissed"
  }

  INVOICE {
    ObjectId _id PK
    ObjectId projectId FK
    ObjectId clientId FK
    number amount
    string currency
    string status "draft|sent|paid|overdue"
    date dueDate
  }

  DOCUMENT {
    ObjectId _id PK
    ObjectId projectId FK
    ObjectId uploadedBy FK
    string name
    string url
    string type
    date uploadedAt
  }

  MESSAGE {
    ObjectId _id PK
    ObjectId projectId FK
    ObjectId senderId FK
    string body
    date sentAt
    boolean read
  }

  INVITE {
    ObjectId _id PK
    ObjectId consultancyId FK "nullable for admin invites"
    ObjectId clientId FK "nullable — set when inviting a client employee"
    string email
    string role "client|consultancy|admin"
    string clerkInvitationId UK
    string status "pending|accepted|expired|revoked"
    date expiresAt
    date invitedAt
  }

  OFFER {
    ObjectId _id PK
    ObjectId consultancyId FK
    ObjectId clientId FK
    ObjectId projectId FK "nullable — set after conversion"
    string title
    OfferItem[] items "embedded line items"
    number totalAmount "derived from items"
    string currency
    string status "draft|sent|accepted|rejected"
    date validUntil
    string notes
  }

  SERVICE {
    ObjectId _id PK
    ObjectId consultancyId FK
    string type "report|recommendation|document|service"
    string name
    string description
    number defaultUnitPrice
    string currency
    boolean active
  }

  OFFER_ITEM {
    ObjectId serviceId FK "nullable — snapshot source"
    string type "report|recommendation|document|service"
    string serviceName
    string description
    number quantity
    number unitPrice "snapshot at offer creation"
    number subtotal "quantity x unitPrice"
  }

  CONSULTANCY ||--o{ USER : "employs"
  CLIENT ||--o{ USER : "employs"
  CONSULTANCY ||--o{ CLIENT : "manages"
  CLIENT ||--o{ PROJECT : "has"
  CONSULTANCY ||--o{ PROJECT : "runs"
  PROJECT ||--o{ REPORT : "contains"
  PROJECT ||--o{ RECOMMENDATION : "contains"
  PROJECT ||--o{ INVOICE : "billed via"
  PROJECT ||--o{ DOCUMENT : "has"
  PROJECT ||--o{ MESSAGE : "has"
  CONSULTANCY ||--o{ INVITE : "sends"
  CLIENT ||--o{ INVITE : "receives employees via"
  INVITE ||--o| USER : "becomes"
  CONSULTANCY ||--o{ SERVICE : "defines"
  SERVICE ||--o{ OFFER_ITEM : "sourced by"
  CONSULTANCY ||--o{ OFFER : "creates"
  CLIENT ||--o{ OFFER : "receives"
  OFFER ||--o| PROJECT : "converts to"
  OFFER ||--|{ OFFER_ITEM : "contains"
```

---

### Mongoose models

See [`src/models/`](../src/models/) for the authoritative schema definitions:

| File | Model |
|------|-------|
| `src/models/User.js` | User |
| `src/models/Consultancy.js` | Consultancy |
| `src/models/Client.js` | Client |
| `src/models/Project.js` | Project |
| `src/models/Report.js` | Report |
| `src/models/Recommendation.js` | Recommendation |
| `src/models/Invoice.js` | Invoice |
| `src/models/Document.js` | Document |
| `src/models/Message.js` | Message |
| `src/models/Invite.js` | Invite |
| `src/models/Offer.js` | Offer |
| `src/models/Service.js` | Service |