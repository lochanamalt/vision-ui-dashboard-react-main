import { describe, expect, it } from 'vitest';
import {
    findDriftPoint,
    findGlowTurn,
    findPointerFollowStart,
    followPointer,
    formatSavedPointer,
    parseSavedPointer,
    toViewportFraction,
} from './pointerFollow';

const VIEWPORT = { width: 1000, height: 800 };

describe('followPointer', () => {
    it('moves 8% of the way toward the pointer on each frame', () => {
        const { point } = followPointer({ current: { x: 0, y: 0 }, target: { x: 100, y: 200 }, viewport: VIEWPORT });

        expect(point.x).toBeCloseTo(8);
        expect(point.y).toBeCloseTo(16);
    });

    // 99.4 eases to 99.448, still 0.552px short.
    it('keeps moving while a frame leaves the glow half a pixel or more from the pointer on either axis', () => {
        const step = followPointer({ current: { x: 99.4, y: 200 }, target: { x: 100, y: 200 }, viewport: VIEWPORT });

        expect(step.isSettled).toBe(false);
    });

    // 99.5 eases to 99.54 and 200.5 to 200.46, both within half a pixel.
    it('settles on the pointer once a frame brings the glow within half a pixel of it on both axes', () => {
        const step = followPointer({ current: { x: 99.5, y: 200.5 }, target: { x: 100, y: 200 }, viewport: VIEWPORT });

        expect(step.isSettled).toBe(true);
        expect(step.point).toEqual({ x: 100, y: 200 });
    });

    for (const { where, point, normalized } of [
        { where: 'the center', point: { x: 500, y: 400 }, normalized: { x: 0, y: 0 } },
        { where: 'the top-left corner', point: { x: 0, y: 0 }, normalized: { x: -1, y: -1 } },
        { where: 'the bottom-right corner', point: { x: 1000, y: 800 }, normalized: { x: 1, y: 1 } },
        {
            where: 'a quarter across and three quarters down',
            point: { x: 250, y: 600 },
            normalized: { x: -0.5, y: 0.5 },
        },
    ]) {
        it(`places the glow at ${normalized.x}, ${normalized.y} on a −1 to 1 scale at ${where}`, () => {
            const step = followPointer({ current: point, target: point, viewport: VIEWPORT });

            expect(step.normalized.x).toBeCloseTo(normalized.x);
            expect(step.normalized.y).toBeCloseTo(normalized.y);
        });
    }

    it('places the glow at the center of a viewport with no size, rather than at no number at all', () => {
        const point = { x: 0, y: 0 };
        const step = followPointer({ current: point, target: point, viewport: { width: 0, height: 0 } });

        expect(step.normalized).toEqual({ x: 0, y: 0 });
    });
});

describe('findPointerFollowStart', () => {
    it('starts the glow the given fractions of the way across and down the viewport', () => {
        expect(findPointerFollowStart(VIEWPORT, { x: 0.5, y: 0.3 })).toEqual({ x: 500, y: 240 });
        expect(findPointerFollowStart(VIEWPORT, { x: 0.1, y: 0.75 })).toEqual({ x: 100, y: 600 });
    });
});

describe('findGlowTurn', () => {
    it('leaves the glow unturned at the viewport top-left corner', () => {
        expect(findGlowTurn({ x: 0, y: 0 })).toBe(0);
    });

    it('turns the glow three quarters across the viewport and half down it', () => {
        expect(findGlowTurn({ x: 1, y: 0 })).toBe(270);
        expect(findGlowTurn({ x: 0, y: 1 })).toBe(180);
    });

    it('turns the glow at the start by what global.css works out for it', () => {
        expect(findGlowTurn({ x: 0.5, y: 0.3 })).toBeCloseTo(189);
    });
});

describe('toViewportFraction', () => {
    it('gives a point as fractions of the way across and down the viewport', () => {
        expect(toViewportFraction({ x: 250, y: 200 }, VIEWPORT)).toEqual({ x: 0.25, y: 0.25 });
    });

    it('keeps a point the pointer left the viewport at to its edges', () => {
        expect(toViewportFraction({ x: -40, y: 900 }, VIEWPORT)).toEqual({ x: 0, y: 1 });
    });

    it('puts a point in a viewport with no size at its center, rather than at no number at all', () => {
        expect(toViewportFraction({ x: 10, y: 10 }, { width: 0, height: 0 })).toEqual({ x: 0.5, y: 0.5 });
    });
});

describe('parseSavedPointer', () => {
    it('reads a saved position as fractions across and down', () => {
        expect(parseSavedPointer('{"x":0.25,"y":0.75}')).toEqual({ x: 0.25, y: 0.75 });
    });

    it('reads nothing when nothing is saved', () => {
        expect(parseSavedPointer(null)).toBeNull();
    });

    // Storage is anyone's to write, so what is read back is checked rather than trusted.
    for (const saved of ['not json', '[0.5,0.5]', '{"x":"0.5","y":0.5}', '{"x":0.5}', '{"x":1.5,"y":0.5}', 'null']) {
        it(`ignores ${saved}, which is not a position inside the viewport`, () => {
            expect(parseSavedPointer(saved)).toBeNull();
        });
    }
});

describe('formatSavedPointer', () => {
    it('saves a position so it reads back the same', () => {
        expect(parseSavedPointer(formatSavedPointer({ x: 0.25, y: 0.75 }))).toEqual({ x: 0.25, y: 0.75 });
    });
});

describe('findDriftPoint', () => {
    const ORIGIN = { x: 500, y: 240 };
    /** Half a minute of animation frames at 60 a second. */
    const FRAME_TIMES = Array.from({ length: 1800 }, (_, frame) => frame * (1000 / 60));

    it('starts where the glow rests', () => {
        expect(findDriftPoint(0, ORIGIN, VIEWPORT)).toEqual(ORIGIN);
    });

    it('wanders away from where it started', () => {
        const point = findDriftPoint(5000, ORIGIN, VIEWPORT);

        expect(Math.hypot(point.x - ORIGIN.x, point.y - ORIGIN.y)).toBeGreaterThan(50);
    });

    it('stays inside the viewport', () => {
        for (const time of FRAME_TIMES) {
            const { x, y } = findDriftPoint(time, ORIGIN, VIEWPORT);
            expect(x).toBeGreaterThanOrEqual(0);
            expect(x).toBeLessThanOrEqual(VIEWPORT.width);
            expect(y).toBeGreaterThanOrEqual(0);
            expect(y).toBeLessThanOrEqual(VIEWPORT.height);
        }
    });

    // Slow enough to read as drifting rather than darting: a few pixels a frame at most.
    it('moves at most 3px from one frame to the next', () => {
        FRAME_TIMES.slice(1).forEach((time, index) => {
            const previous = findDriftPoint(FRAME_TIMES[index], ORIGIN, VIEWPORT);
            const point = findDriftPoint(time, ORIGIN, VIEWPORT);
            expect(Math.hypot(point.x - previous.x, point.y - previous.y)).toBeLessThanOrEqual(3);
        });
    });
});
