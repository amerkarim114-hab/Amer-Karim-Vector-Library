<!-- ak-author -->
<p align="center">
  <a href="https://eng-amer-karim.vercel.app"><img src="author.png" width="88" height="88" alt="Eng. Amer Karim"></a><br>
  <a href="https://eng-amer-karim.vercel.app"><b>Eng. Amer Karim</b> — Senior 2027 · One Day or Day One</a>
</p>

---

# Amer Karim Vector Library

3D vector algebra and statics helpers for Thanawiya physics and engineering work, written in strict TypeScript with no dependencies and no I/O. Every function is unit tested against fixed cases and against algebraic identities over thousands of random inputs.

[![CI](https://github.com/amerkarim114-hab/Amer-Karim-Vector-Library/actions/workflows/ci.yml/badge.svg)](https://github.com/amerkarim114-hab/Amer-Karim-Vector-Library/actions/workflows/ci.yml)

**Live demo:** https://amerkarim114-hab.github.io/Amer-Karim-Vector-Library/ - moment of a force, moment arm, angle and projection, computed by the same module this package ships.

## What it is for

Statics and mechanics questions come down to a few operations on 3D vectors: add forces, take a moment, find the perpendicular distance from a point to a line of action, resolve a force along a member. This library is that set of operations, kept small enough to read in one sitting and tested hard enough to trust in an exam answer.

Units are whatever you put in. If positions are in metres and forces in newtons, moments come out in newton-metres and moment arms in metres.

## Install

The package is not published to npm. Use it straight from GitHub:

```bash
npm install github:amerkarim114-hab/Amer-Karim-Vector-Library
```

Or copy `dist/vec.js` into your project; it is a single ES module with no imports.

## Use

```js
import { vec, sub, cross, momentArm, angleDeg, resultant } from "amer-karim-vector-library";

const o = vec(0, 0, 0);
const p = vec(2, 0, 0);          // force applied 2 m along x
const F = vec(0, 10, 0);         // 10 N along y

const M = cross(sub(p, o), F);   // [0, 0, 20] N m
const d = momentArm(o, p, F);    // 2 m
const t = angleDeg(sub(p, o), F) // 90 degrees

// A couple: equal and opposite forces 2 m apart give no net force but a 2 N m moment.
const { F: net, M: couple } = resultant([
  { at: vec(0, 0, 0), F: vec(0, 1, 0) },
  { at: vec(2, 0, 0), F: vec(0, -1, 0) },
]);
```

In the browser, load the module directly:

```html
<script type="module">
  import { vec, cross, norm } from "./dist/vec.js";
  console.log(norm(cross(vec(1, 0, 0), vec(0, 1, 0)))); // 1
</script>
```

## API

Every vector is a `readonly [number, number, number]`. Functions are pure and return new arrays.

| Function | Returns | Notes |
|---|---|---|
| `vec(x, y, z)` | `V3` | Throws `TypeError` on NaN, Infinity or a missing component, so a bad input cannot travel silently |
| `add(a, b)`, `sub(a, b)`, `scale(a, k)`, `neg(a)` | `V3` | Component-wise |
| `dot(a, b)` | `number` | |
| `cross(a, b)` | `V3` | Right-handed |
| `norm(a)`, `normSq(a)` | `number` | `normSq` is exact for integers |
| `unit(a)` | `V3` | Throws `RangeError` on the zero vector |
| `angleRad(a, b)`, `angleDeg(a, b)` | `number` | Throws `RangeError` if either vector is zero |
| `moment(r, F)` | `V3` | `r x F` about the origin |
| `momentAbout(o, p, F)` | `V3` | `(p - o) x F` about any reference point |
| `momentArm(o, p, F)` | `number` | Perpendicular distance to the line of action, `|M| / |F|`; throws if `F` is zero |
| `component(a, b)` | `number` | Scalar projection of `a` on `b` |
| `project(a, b)` | `V3` | Vector projection of `a` on `b` |
| `reject(a, b)` | `V3` | Part of `a` perpendicular to `b` |
| `tripleProduct(a, b, c)` | `number` | `a . (b x c)`, signed volume |
| `distance(a, b)`, `lerp(a, b, t)` | `number` / `V3` | |
| `isParallel(a, b, tol)`, `isPerpendicular(a, b, tol)` | `boolean` | Tolerance defaults to `1e-9` |
| `sum(...vs)`, `centroid(points)` | `V3` | `centroid` throws on an empty list |
| `resultant(forces, o)` | `{ F, M }` | Net force and net moment of a force system about `o` |
| `roundV(a, dp)` | `V3` | Display rounding; never returns `-0` |

## Test

```bash
npm install      # installs typescript only
npm test         # builds with tsc, then runs node --test on the built module
npm run typecheck
```

The suite has 9 groups: fixed cases, moment and moment arm, projection and rejection, triple product and distance, sum and centroid and equilibrium, edge cases that must throw instead of returning `NaN`, display rounding, predicates, and 5000 random triples checked against identities such as `|a x b|^2 + (a.b)^2 = |a|^2 |b|^2` and `d = |r| sin(theta)`.

The tests import `dist/vec.js`, the built artefact, not the TypeScript source, so they exercise exactly what ships.

## CI

`.github/workflows/ci.yml` runs on every push and pull request: strict typecheck, the test suite on Node 20, 22 and 24, and a check that `dist/` matches the source (a stale build fails the job).

## Licence

MIT. See [LICENSE](LICENSE).
