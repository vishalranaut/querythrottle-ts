# GraphQL · decision 1

## Goal

Bound nested resolver work before accepting operations for API teams.

## Decision

Traverse a normalized GraphQL selection graph. Resolve named fragments with active-path cycle checks and memoize their summaries. Multiply nested costs by list cardinality using arbitrary-precision arithmetic, then report the most expensive top-level fields.

## Constraints

Input is a normalized selection tree plus fragments. Parse and validate the schema separately. Duplicate selections are charged separately for conservative estimates. A maximum traversal depth bounds recursion.

## Verification

The [test suite](../engine.test.mjs) exercises the public interface. The initial local check took 1214 ms including setup and compilation where applicable. This measures the verification command on one Linux workspace. It does not estimate production throughput.
