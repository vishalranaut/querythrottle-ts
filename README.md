# querythrottle-ts

Bound nested resolver work before accepting operations.

Traverse a normalized GraphQL selection graph. Resolve named fragments with active-path cycle checks and memoize their summaries. Multiply nested costs by list cardinality using arbitrary-precision arithmetic, then report the most expensive top-level fields.

## Run the checks

Use Node.js 24.12 or newer and npm. From the repository root run the same checks as CI.

```sh
bash verify.sh
```

## Executable example

[Source](src/index.ts) · [Full test suite](engine.test.mjs) · [Design decision](docs/design.md)

The excerpt below comes from the test suite.

```typescript
import { test } from "node:test";
import a from "node:assert/strict";
import { estimate } from "./src/index.ts";
test("factorization agrees with explicit expansion", () => {
  for (let n = 0; n < 100; n++) {
    const f = {
      name: "comments",
      fanout: n,
      children: [{ spread: "author" }, { spread: "author" }],
    };
    const r = estimate([f], { author: [{ name: "profile", weight: 5 }] }, 100n);
    a.equal(r.total, BigInt(1 + n * 10));
    a.equal(r.allowed, n < 10);
  }
});
test("nested fanout remains exact and cycles fail closed", () => {
  const huge = {
    name: "a",
    fanout: 1e9,
    children: [{ name: "b", fanout: 1e9, children: [{ name: "c" }] }],
  };
  a.equal(estimate([huge], {}, 0n).total, 1000000001000000001n);
  a.throws(() => estimate([{ spread: "a" }], { a: [{ spread: "a" }] }, 1n));
  a.throws(() => estimate([{ name: "bad", weight: -1 }], {}, 2n));
});
```

## Limits

Input is a normalized selection tree plus fragments. Parse and validate the schema separately. Duplicate selections are charged separately for conservative estimates. A maximum traversal depth bounds recursion.

## Further work

Learn cardinalities. See [contribution notes](CONTRIBUTING.md) and [license](LICENSE).
