// Tests for the built artefact (dist/vec.js), not the TypeScript source, so what
// runs here is exactly what ships. Run with: npm test
import test from "node:test";
import assert from "node:assert/strict";
import {
  vec, ZERO, add, sub, scale, neg, dot, normSq, norm, cross, unit,
  angleRad, angleDeg, moment, momentAbout, momentArm, component, project,
  reject, tripleProduct, distance, lerp, isParallel, isPerpendicular, sum,
  centroid, roundV, resultant,
} from "../dist/vec.js";

const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const nearV = (a, b, tol = 1e-9) =>
  near(a[0], b[0], tol) && near(a[1], b[1], tol) && near(a[2], b[2], tol);

// Seeded LCG so failures are reproducible.
let seed = 12345;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648) * 20 - 10;
const rv = () => vec(rnd(), rnd(), rnd());

test("fixed cases", () => {
  assert.deepEqual(cross(vec(1, 0, 0), vec(0, 1, 0)), [0, 0, 1]);
  assert.deepEqual(cross(vec(0, 1, 0), vec(1, 0, 0)), [0, 0, -1]);
  assert.equal(dot(vec(1, 2, 3), vec(4, 5, 6)), 32);
  assert.equal(normSq(vec(3, 4, 0)), 25);
  assert.equal(norm(vec(3, 4, 0)), 5);
  assert.deepEqual(add(vec(1, 2, 3), vec(4, 5, 6)), [5, 7, 9]);
  assert.deepEqual(sub(vec(4, 5, 6), vec(1, 2, 3)), [3, 3, 3]);
  assert.deepEqual(scale(vec(1, -2, 3), 2), [2, -4, 6]);
  assert.deepEqual(neg(vec(1, -2, 3)), [-1, 2, -3]);
  assert.ok(nearV(unit(vec(0, 3, 4)), vec(0, 0.6, 0.8), 1e-12));
  assert.deepEqual(unit(vec(0, 0, 5)), [0, 0, 1]);
  assert.ok(near(angleDeg(vec(1, 0, 0), vec(0, 1, 0)), 90));
  assert.ok(near(angleDeg(vec(1, 0, 0), vec(1, 0, 0)), 0));
  assert.ok(near(angleDeg(vec(1, 0, 0), vec(-1, 0, 0)), 180));
});

test("moment and moment arm", () => {
  // A 10 N force along +y applied at (2,0,0): moment about the origin is 20 N m about +z.
  assert.deepEqual(moment(vec(2, 0, 0), vec(0, 10, 0)), [0, 0, 20]);
  assert.ok(near(momentArm(ZERO, vec(2, 0, 0), vec(0, 10, 0)), 2));
  // Force through the reference point has no moment.
  assert.deepEqual(momentAbout(vec(3, 3, 3), vec(3, 3, 3), vec(0, 5, 0)), [0, 0, 0]);
  assert.equal(momentArm(vec(3, 3, 3), vec(3, 3, 3), vec(0, 5, 0)), 0);
  // A force parallel to its arm has no moment.
  assert.ok(near(norm(momentAbout(ZERO, vec(5, 0, 0), vec(10, 0, 0))), 0));
});

test("projection, component, reject", () => {
  const a = vec(3, 4, 0);
  const b = vec(1, 0, 0);
  assert.equal(component(a, b), 3);
  assert.deepEqual(project(a, b), [3, 0, 0]);
  assert.deepEqual(reject(a, b), [0, 4, 0]);
  assert.ok(near(norm(project(a, b)) ** 2 + norm(reject(a, b)) ** 2, normSq(a)));
});

test("triple product and distance", () => {
  assert.equal(tripleProduct(vec(1, 0, 0), vec(0, 1, 0), vec(0, 0, 1)), 1);
  assert.equal(tripleProduct(vec(0, 1, 0), vec(1, 0, 0), vec(0, 0, 1)), -1);
  assert.equal(tripleProduct(vec(1, 1, 0), vec(1, 0, 1), vec(0, 1, 1)), -2);
  assert.equal(distance(vec(1, 2, 3), vec(1, 2, 7)), 4);
  assert.deepEqual(lerp(vec(0, 0, 0), vec(10, 0, 0), 0.25), [2.5, 0, 0]);
});

test("sum, centroid, resultant equilibrium", () => {
  assert.deepEqual(sum(vec(1, 1, 1), vec(2, 2, 2), vec(3, 3, 3)), [6, 6, 6]);
  assert.deepEqual(centroid([vec(0, 0, 0), vec(2, 0, 0), vec(0, 3, 0)]), [2 / 3, 1, 0]);
  assert.throws(() => centroid([]), RangeError);
  // Three forces meeting at one point with zero sum: no resultant force, no moment.
  const r = resultant([
    { at: vec(1, 1, 1), F: vec(10, 0, 0) },
    { at: vec(1, 1, 1), F: vec(-10, 0, 0) },
  ]);
  assert.ok(nearV(r.F, ZERO));
  assert.ok(nearV(r.M, ZERO));
  // A couple: equal and opposite forces at different points give zero force, non-zero moment.
  const couple = resultant([
    { at: vec(0, 0, 0), F: vec(0, 1, 0) },
    { at: vec(2, 0, 0), F: vec(0, -1, 0) },
  ]);
  assert.ok(nearV(couple.F, ZERO));
  assert.ok(nearV(couple.M, vec(0, 0, -2)));
});

test("edge cases throw instead of returning NaN", () => {
  assert.throws(() => unit(ZERO), RangeError);
  assert.throws(() => angleRad(ZERO, vec(1, 0, 0)), RangeError);
  assert.throws(() => angleRad(vec(1, 0, 0), ZERO), RangeError);
  assert.throws(() => project(vec(1, 0, 0), ZERO), RangeError);
  assert.throws(() => component(vec(1, 0, 0), ZERO), RangeError);
  assert.throws(() => momentArm(ZERO, vec(1, 0, 0), ZERO), RangeError);
  assert.throws(() => vec(NaN, 0, 0), TypeError);
  assert.throws(() => vec(0, Infinity, 0), TypeError);
  assert.throws(() => vec(0, 0), TypeError);
});

test("roundV", () => {
  assert.deepEqual(roundV(vec(1.23456789, -0.0000001, 2), 3), [1.235, 0, 2]);
});

test("predicates", () => {
  assert.ok(isParallel(vec(1, 2, 3), vec(2, 4, 6)));
  assert.ok(!isParallel(vec(1, 0, 0), vec(0, 1, 0)));
  assert.ok(isPerpendicular(vec(1, 0, 0), vec(0, 5, 7)));
  assert.ok(!isPerpendicular(vec(1, 1, 0), vec(0, 5, 7)));
});

test("algebraic identities hold on 5000 random triples", () => {
  for (let i = 0; i < 5000; i++) {
    const a = rv(), b = rv(), c = rv();
    const k = rnd();

    // cross is perpendicular to both inputs
    assert.ok(near(dot(cross(a, b), a), 0, 1e-6));
    assert.ok(near(dot(cross(a, b), b), 0, 1e-6));
    // cross is antisymmetric
    assert.ok(nearV(cross(a, b), neg(cross(b, a)), 1e-9));
    // dot is linear in the second argument
    assert.ok(near(dot(a, add(b, c)), dot(a, b) + dot(a, c), 1e-6));
    // scaling scales the length by |k|
    assert.ok(near(norm(scale(a, k)), Math.abs(k) * norm(a), 1e-6));
    // add then subtract returns the original
    assert.ok(near(norm(sub(add(a, b), b)), norm(a), 1e-6));
    // Lagrange: |a x b|^2 + (a.b)^2 = |a|^2 |b|^2
    assert.ok(near(normSq(cross(a, b)) + dot(a, b) ** 2, normSq(a) * normSq(b), 1e-6));
    // unit vector has length 1 (when defined)
    if (norm(a) > 1e-6) assert.ok(near(norm(unit(a)), 1, 1e-9));
    // angle is symmetric and inside [0, 180]
    if (norm(a) > 1e-6 && norm(b) > 1e-6) {
      const t = angleDeg(a, b);
      assert.ok(t >= 0 && t <= 180);
      assert.ok(near(t, angleDeg(b, a), 1e-9));
    }
    // moment arm equals |r| sin(theta)
    const f = vec(0, 0, 0);
    if (norm(b) > 1e-6 && norm(a) > 1e-6) {
      assert.ok(near(momentArm(f, a, b), norm(a) * Math.sin(angleRad(a, b)), 1e-6));
    }
    // triple product is invariant under cyclic permutation
    assert.ok(near(tripleProduct(a, b, c), tripleProduct(b, c, a), 1e-6));
    // projection + rejection reconstruct the vector
    if (norm(b) > 1e-6) {
      assert.ok(nearV(add(project(a, b), reject(a, b)), a, 1e-6));
    }
  }
});
