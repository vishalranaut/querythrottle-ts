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

test("cached fragments obey the depth limit at each use site", () => {
  const leaf = { spread: "leaf" };
  const fragments = { leaf: [{ name: "id" }] };
  let deep = leaf;
  for (let i = 0; i < 127; i++) deep = { name: "n", children: [deep] };
  a.equal(estimate([leaf, deep], fragments, 200n).total, 129n);
  deep = { name: "n", children: [deep] };
  const limit = /depth limit/;
  a.throws(() => estimate([deep, leaf], fragments, 200n), limit);
  a.throws(() => estimate([leaf, deep], fragments, 200n), limit);
});
