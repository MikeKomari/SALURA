# 0006. Lexical retrieval (BM25, trigram), no vector store

- **Status:** Proposed
- **Date:** 2026-12-01

## Context
The policy corpus is four Markdown files (`packages/agent/knowledge`) and the catalog has 30 products, written in Indonesian with local vocabulary.

## Decision
We chose **BM25 over policy sections and trigram matching for product names** over embeddings and a vector store, because it is exact, explainable (stable citation ids) and needs no embedding provider.

## Alternatives considered
| Option | Why not |
|---|---|
| Embeddings + pgvector | Extra provider cost and latency; little gain at this size |

## Consequences
- Good: no extra dependency; the evaluation checks that the right section was retrieved.
- Bad: weaker on synonyms not in the vocabulary list.
- Accepted risk: revisit when a real catalog is far larger than 30 products.
