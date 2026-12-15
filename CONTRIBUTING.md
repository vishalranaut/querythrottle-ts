# Contributing

Run `bash verify.sh` before proposing changes. Include a minimal reproducer for each behavioral fix. Update [engine.test.mjs](engine.test.mjs) and describe the effect on memory use and running time.

Input is a normalized selection tree plus fragments. Parse and validate the schema separately. Duplicate selections are charged separately for conservative estimates. A maximum traversal depth bounds recursion.
