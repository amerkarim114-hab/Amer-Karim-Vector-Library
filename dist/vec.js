// Amer Karim Vector Library (TypeScript): 3D vectors for statics and mechanics.
// Pure functions, no dependencies, no I/O. Every function is unit tested against
// algebraic identities (see test/vec.test.js) as well as fixed cases.
const isNum = (n) => Number.isFinite(n);
function check(a, name) {
    if (a.length !== 3 || !isNum(a[0]) || !isNum(a[1]) || !isNum(a[2])) {
        throw new TypeError(name + " must be three finite numbers, got " + JSON.stringify(a));
    }
}
/** Build a vector. Rejects NaN and Infinity so a bad input cannot travel silently. */
export const vec = (x, y, z) => {
    const v = [x, y, z];
    check(v, "vec");
    return v;
};
export const ZERO = [0, 0, 0];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const neg = (a) => [-a[0], -a[1], -a[2]];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Square of the length. Exact for integers, so tests can compare it directly. */
export const normSq = (a) => dot(a, a);
export const norm = (a) => Math.sqrt(dot(a, a));
export const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
];
/** Unit vector in the same direction. Throws on the zero vector. */
export function unit(a) {
    const n = norm(a);
    if (n === 0)
        throw new RangeError("the zero vector has no direction");
    return scale(a, 1 / n);
}
export function angleRad(a, b) {
    const n = norm(a) * norm(b);
    if (n === 0)
        throw new RangeError("zero vector has no angle");
    const c = dot(a, b) / n;
    return Math.acos(c > 1 ? 1 : c < -1 ? -1 : c);
}
export function angleDeg(a, b) {
    return (angleRad(a, b) * 180) / Math.PI;
}
/** Moment of force F applied at position r about the origin: r x F. */
export const moment = (r, F) => cross(r, F);
/** Moment of F applied at point p about a reference point o: (p - o) x F. */
export const momentAbout = (o, p, F) => cross(sub(p, o), F);
/**
 * Perpendicular distance from a reference point to the line of action of F.
 * d = |M| / |F|. Throws when F is zero.
 */
export function momentArm(o, p, F) {
    const f = norm(F);
    if (f === 0)
        throw new RangeError("a zero force has no line of action");
    return norm(momentAbout(o, p, F)) / f;
}
/** Component of a along b (scalar projection). Throws when b is zero. */
export function component(a, b) {
    const n = norm(b);
    if (n === 0)
        throw new RangeError("cannot project onto the zero vector");
    return dot(a, b) / n;
}
/** Projection of a onto b (vector). Throws when b is zero. */
export function project(a, b) {
    const bb = normSq(b);
    if (bb === 0)
        throw new RangeError("cannot project onto the zero vector");
    return scale(b, dot(a, b) / bb);
}
/** Part of a perpendicular to b. */
export const reject = (a, b) => sub(a, project(a, b));
/** Scalar triple product a . (b x c): signed volume of the parallelepiped. */
export const tripleProduct = (a, b, c) => dot(a, cross(b, c));
export const distance = (a, b) => norm(sub(a, b));
export const lerp = (a, b, t) => add(scale(a, 1 - t), scale(b, t));
export const isParallel = (a, b, tol = 1e-9) => norm(cross(a, b)) <= tol;
export const isPerpendicular = (a, b, tol = 1e-9) => Math.abs(dot(a, b)) <= tol;
/** Sum of any number of vectors. */
export const sum = (...vs) => vs.reduce(add, ZERO);
/** Centroid (average) of points. Throws on an empty list. */
export function centroid(points) {
    if (points.length === 0)
        throw new RangeError("centroid of no points is undefined");
    return scale(sum(...points), 1 / points.length);
}
/** Round every component to dp decimals, for display. */
export const roundV = (a, dp = 6) => {
    const f = Math.pow(10, dp);
    // `|| 0` turns -0 into 0 so a display never shows "-0".
    return [
        Math.round(a[0] * f) / f || 0,
        Math.round(a[1] * f) / f || 0,
        Math.round(a[2] * f) / f || 0,
    ];
};
/** Equilibrium check for a set of forces: the resultant force and moment about o. */
export function resultant(forces, o = ZERO) {
    let F = ZERO;
    let M = ZERO;
    for (const f of forces) {
        F = add(F, f.F);
        M = add(M, momentAbout(o, f.at, f.F));
    }
    return { F, M };
}
