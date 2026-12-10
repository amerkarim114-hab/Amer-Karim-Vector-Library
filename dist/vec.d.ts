export type V3 = readonly [number, number, number];
/** Build a vector. Rejects NaN and Infinity so a bad input cannot travel silently. */
export declare const vec: (x: number, y: number, z: number) => V3;
export declare const ZERO: V3;
export declare const add: (a: V3, b: V3) => V3;
export declare const sub: (a: V3, b: V3) => V3;
export declare const scale: (a: V3, k: number) => V3;
export declare const neg: (a: V3) => V3;
export declare const dot: (a: V3, b: V3) => number;
/** Square of the length. Exact for integers, so tests can compare it directly. */
export declare const normSq: (a: V3) => number;
export declare const norm: (a: V3) => number;
export declare const cross: (a: V3, b: V3) => V3;
/** Unit vector in the same direction. Throws on the zero vector. */
export declare function unit(a: V3): V3;
export declare function angleRad(a: V3, b: V3): number;
export declare function angleDeg(a: V3, b: V3): number;
/** Moment of force F applied at position r about the origin: r x F. */
export declare const moment: (r: V3, F: V3) => V3;
/** Moment of F applied at point p about a reference point o: (p - o) x F. */
export declare const momentAbout: (o: V3, p: V3, F: V3) => V3;
/**
 * Perpendicular distance from a reference point to the line of action of F.
 * d = |M| / |F|. Throws when F is zero.
 */
export declare function momentArm(o: V3, p: V3, F: V3): number;
/** Component of a along b (scalar projection). Throws when b is zero. */
export declare function component(a: V3, b: V3): number;
/** Projection of a onto b (vector). Throws when b is zero. */
export declare function project(a: V3, b: V3): V3;
/** Part of a perpendicular to b. */
export declare const reject: (a: V3, b: V3) => V3;
/** Scalar triple product a . (b x c): signed volume of the parallelepiped. */
export declare const tripleProduct: (a: V3, b: V3, c: V3) => number;
export declare const distance: (a: V3, b: V3) => number;
export declare const lerp: (a: V3, b: V3, t: number) => V3;
export declare const isParallel: (a: V3, b: V3, tol?: number) => boolean;
export declare const isPerpendicular: (a: V3, b: V3, tol?: number) => boolean;
/** Sum of any number of vectors. */
export declare const sum: (...vs: V3[]) => V3;
/** Centroid (average) of points. Throws on an empty list. */
export declare function centroid(points: readonly V3[]): V3;
/** Round every component to dp decimals, for display. */
export declare const roundV: (a: V3, dp?: number) => V3;
/** Equilibrium check for a set of forces: the resultant force and moment about o. */
export declare function resultant(forces: readonly {
    at: V3;
    F: V3;
}[], o?: V3): {
    F: V3;
    M: V3;
};
