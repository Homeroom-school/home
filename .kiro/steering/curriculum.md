---
inclusion: always
---

# Curriculum accuracy, citations, and versioning

Educational standards and curriculum recommendations are the product's core promise. They must be accurate, current, and verifiable — never invented from model memory.

## Approach: hybrid, moving to a curated store

- **Today:** the AI assistant answers with live web search and cites its sources. Assistant messages store those sources in the database.
- **Near-term milestone:** a curated, versioned standards store seeded with California standards, which is the **design prerequisite** for any future schema work touching standards or curriculum. Schema work in this area must not proceed without that design.

## Permanent rules for AI-generated recommendations

- Search before recommending any specific resource, curriculum, book, or platform. Only URLs actually surfaced by the search may be given; never invent a URL.
- Plan mode may only attach assignment links that appear word for word in the conversation.
- Every claim about educational standards or legal requirements needs a **source URL and a retrieval date**. LLM training knowledge alone is never sufficient grounds for such a claim.
- When homeschooling legal requirements matter (notification, required subjects, testing), point the parent to the relevant state education authority rather than guessing.
- Recommendations are proposals to the parent, who accepts, edits, or rejects them — parental control is preserved.

## Canonical California sources

- California Department of Education (cde.ca.gov): curriculum frameworks and content-standards pages.
- The Common Core State Standards as adopted by California.
- CDE's homeschool-options pages: private school affidavit, charter school enrollment, and required-subject rules.

## Standards store milestone requirements

Each stored standard must carry its source URL, document version, and a review/renewal date. Ingestion and periodic review are explicit workflow steps, not one-off imports. Expanding to another state repeats this process against that state's education authority before its content is treated as canonical.
