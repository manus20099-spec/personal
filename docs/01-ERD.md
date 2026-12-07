# 01 — Entity Relationship Design (ERD)

**Sequence:** ERD → document schemas → backend implementation/tests → frontend. All identifiers are strings; MongoDB uses `_id` internally. An embedded document is shown as a logical relationship.

```mermaid
erDiagram
    PROFILE ||--o{ PROJECT : showcases
    PROJECT ||--o{ PROJECT_MEDIA : embeds
    EXPERIMENT ||--o{ EXPERIMENT_PRESET : offers
    BOARD ||--o{ TASK : contains
    PROFILE ||--o{ CONTACT_MESSAGE : receives
    PROFILE {
      string id PK
      string displayName
      string role
      string introduction
      string email
      string github
      string location
    }
    PROJECT {
      string slug PK
      string title
      string category
      string summary
      string[] technologies
      string route
      string status
      int order
    }
    PROJECT_MEDIA {
      string id PK
      string projectSlug FK
      string type
      string url
      string alt
    }
    EXPERIMENT {
      string slug PK
      string name
      string description
      string route
    }
    EXPERIMENT_PRESET {
      string id PK
      string experimentSlug FK
      string name
      object settings
    }
    BOARD {
      string id PK
      string name
      string tokenHash
      datetime createdAt
    }
    TASK {
      string id PK
      string boardId FK
      string title
      string description
      string status
      string priority
      datetime updatedAt
    }
    CONTACT_MESSAGE {
      string id PK
      string name
      string email
      string message
      datetime createdAt
      string status
    }
```

## MongoDB physical storage

- `profiles`: single public site profile.
- `projects`: project documents with `media[]` embedded; media has no independent lifecycle.
- `experiments`: experiment documents with curated `presets[]` embedded.
- `boards`: each board contains embedded `tasks[]` and a hash of the private editing token.
- `messages`: contact submissions, stored separately and never publicly listed.

**Why embed?** Project media, experiment presets, and a personal board's tasks are normally fetched together with their parent, so embedding reduces round trips. If boards grow large, extract tasks to a separate collection later. Anonymous boards use unguessable ID and bearer edit token (stored hashed); they are **not** user accounts. No fake users or testimonials.
