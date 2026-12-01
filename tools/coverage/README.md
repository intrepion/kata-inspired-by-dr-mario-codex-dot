# Authored Prism Orchard coverage

With Node 24:

```sh
npm ci --prefix tools/coverage --ignore-scripts --no-audit --no-fund
npm run coverage
```

The PR report instruments the four authored TypeScript game modules before
emission and exercises both existing suites plus a game entry test that
uses DOM and storage doubles. It reports coverage only, not a percentage
gate or a browser rendering test. This is separate from the official
TypeScript 7 test build, application typecheck, Vite build and audit in
the existing unchanged CI. The development tooling and assets are not
part of the game coverage denominator.
