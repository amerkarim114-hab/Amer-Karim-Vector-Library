import { add, sub, scale, dot, cross, norm, angleDeg, moment, V3 } from "./vec";
function ok(c: boolean, m = "assertion failed"): void { if (!c) throw new Error(m); }
const assert = {
  ok,
  strictEqual: (a: unknown, b: unknown) => ok(a === b, "strictEqual " + a + " vs " + b),
  deepStrictEqual: (a: unknown, b: unknown) => ok(JSON.stringify(a) === JSON.stringify(b), "deepEqual " + JSON.stringify(a) + " vs " + JSON.stringify(b)),
  throws: (f: () => void) => { let t = false; try { f(); } catch { t = true; } ok(t, "expected throw"); },
};
declare const console: { log(s: string): void };
assert.deepStrictEqual(cross([1, 0, 0], [0, 1, 0]), [0, 0, 1]);
assert.strictEqual(dot([1, 2, 3], [4, 5, 6]), 32);
assert.ok(Math.abs(angleDeg([1, 0, 0], [0, 1, 0]) - 90) < 1e-9);
assert.deepStrictEqual(moment([2, 0, 0], [0, 10, 0]), [0, 0, 20]);
assert.throws(() => angleDeg([0, 0, 0], [1, 0, 0]));
let s = 5; const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648) * 20 - 10;
const rv = (): V3 => [rnd(), rnd(), rnd()];
for (let i = 0; i < 500; i++) {
  const a = rv(), b = rv(), c = rv(), k = rnd();
  assert.ok(Math.abs(dot(cross(a, b), a)) < 1e-6);
  assert.ok(Math.abs(dot(cross(a, b), b)) < 1e-6);
  const x = cross(a, b), y = cross(b, a); assert.ok(norm(add(x, y)) < 1e-9);
  assert.ok(Math.abs(dot(a, add(b, c)) - (dot(a, b) + dot(a, c))) < 1e-6);
  assert.ok(Math.abs(norm(scale(a, k)) - Math.abs(k) * norm(a)) < 1e-6);
  assert.ok(norm(sub(add(a, b), b)) - norm(a) < 1e-9);
}
console.log("vector tests passed");
