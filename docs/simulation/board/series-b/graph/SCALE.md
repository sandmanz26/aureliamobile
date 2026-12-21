# The knowledge graph at scale (J454)

The catalogue holds 4,058 AKPs today; the business owner speaks of 10,087, about 50,000 and about 120,000. This is the
layout the graph moves to when it grows, and the benchmark behind it (`lib/world/graph-scale.mjs --write` →
`scale-bench.json`, synthetic, seeded, shaped like `graph.json`, ≈ 1.8 edges a node). Today's `graph.json` (v1) stays as
it is: runs 1st–8th record its version, and at 1,902 nodes it is fast enough. Move to v2 at about 10,000 rows.

## v2 layout (`aurelia.simulation.graph/2`, proposed)

| Part | What it holds | Why |
| --- | --- | --- |
| `manifest.json` | schema, version (hash of the shard hashes), type offsets, a sha-256 per shard | a reader checks one small file; a rebuild compares hashes |
| `nodes/<type>.json` | one shard per node type, columnar: `ids[]`, `name[]`, one array per attribute, `prov[]` (index into the provenance table) | 3.3× smaller than objects; load reads only the types it needs |
| `edges/<type>.json` | per edge type, CSR: `offsets[]` (one per node) and `targets[]` (global ints) | an edge is one int; neighbours are a slice |
| `prov.json` | `[by, at, source, reviewed]` rows, shared | who / when / where from / reviewed, per node and per edge, without repeating strings |
| `index/*.json` | precomputed: by need, by StateFlip, by modality, by stage | the hot path stays a Map get |

**Ids.** Stable and never reused: the admin id (`WS-LU-01`, `SF-EMO-01`) for catalogue rows, `type:key` for the rest
(`need:sleep`, `plan:sleep|moderate|…`). A rename changes `name`, never the id; a merge keeps both ids and adds an
`alias` (as `curation.json` does now); a retired row stays with `status: retired`. `uId` (`WL-MET-001`) is the
cross-system id and must stay unique (0 collisions today); `legacyId` is history only (1 collision today, listed).

**Versioning.** The graph version is a hash of its content (v1: of nodes + edges; v2: of the shard hashes). A manifest
records the version it ran on; the quality audit keeps the last 12 versions' counts (`quality.json` `history`) for the trend.

**Provenance and review.** Every node and edge gets `prov: { by, at, source, reviewed }`. Today no catalogue row carries
who or when, every row is a draft, and 49 of 1,756 graph edges (the reviewed need → practice edges) name a reviewer. With
`reviewed` per row the clinical / wellness review runs in batches from `review-queue.json`, highest impact first, and a
run can be restricted to reviewed rows.

**Integrity at scale.** Each check is one pass (duplicate ids and edges, dangling ends, orphans, cycles by iterative
Tarjan): linear in nodes + edges, no recursion limit. 120,000 nodes: 312 ms.

## Benchmark (this machine, 4 cores, node 22, heap after a forced GC)

| Nodes | Edges | v1 size | v1 load | v1 heap | v2 size | v2 load | v2 heap | Lookup v1 / v2 | Integrity |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1,902 | 3,404 | 0.42 MB | 2.9 ms | 0.7 MB | 0.12 MB | 1.0 ms | 0.3 MB | 0.04 / 0.25 µs | 3.9 ms |
| 10,087 | 17,951 | 2.3 MB | 16 ms | 3.8 MB | 0.65 MB | 5.3 ms | 0.4 MB | 0.04 / 0.21 µs | 20 ms |
| 50,000 | 88,875 | 11.6 MB | 89 ms | 19 MB | 3.4 MB | 35 ms | 7 MB | 0.07 / 0.33 µs | 126 ms |
| 120,000 | 213,308 | 28.1 MB | 233 ms | 46 MB | 8.4 MB | 53 ms | 17 MB | 0.12 / 0.31 µs | 312 ms |

Build: v1 251 ms, v2 454 ms at 120,000 (sorting edges into CSR). **Incremental:** one renamed practice changes one shard's
hash, so one of 15 files is rewritten (5.0 of 8.4 MB at 120,000, the practice shard; a finer split by id range would cut it
further); the build itself still recomputes every hash (529 ms). Lookups stay well under a microsecond either way.
Numbers vary run to run by about ±20%; the file holds the last run.

## When to move

At ~10,000 rows (or when `graph.json` passes ~2 MB), write v2 beside v1, keep `loadGraph()`'s interface (`poolForNeed`,
`plain`, `byFlip`) and point it at v2; runs record the version they read, so nothing earlier moves.
