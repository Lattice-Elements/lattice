const WHITESPACE = /\s+/;
const LENGTH = /^(\d*\.?\d+)(px|%)?$/;
const REPEAT = /^repeat\((.+)\)$/;

class Length {
    static parse(text) {
        const match = LENGTH.exec(text);
        return match ? new Length(Number(match[1]), match[2] === '%') : null;
    }

    constructor(amount, percent) {
        this.amount = amount;
        this.percent = percent;
    }

    toPixels(size) {
        return this.percent ? size * this.amount / 100 : this.amount;
    }
}

class RepeatSnapPoint {
    static match(token) {
        const inner = REPEAT.exec(token)?.[1];
        return inner === undefined ? null : Length.parse(inner);
    }

    constructor(interval) {
        this.interval = interval;
    }

    nearest(position, size) {
        const step = this.interval.toPixels(size);
        return step > 0 ? Math.round(position / step) * step : position;
    }
}

class FixedSnapPoint {
    static match(token) {
        return Length.parse(token);
    }

    constructor(length) {
        this.length = length;
    }

    nearest(position, size) {
        return this.length.toPixels(size);
    }
}

const SNAP_POINTS = [
    RepeatSnapPoint,
    FixedSnapPoint,
];

function snapPointFor(token) {
    for (const SnapPoint of SNAP_POINTS) {
        const match = SnapPoint.match(token);
        if (match) return new SnapPoint(match);
    }
    console.warn(`ltc-split-panel: ignoring unrecognized snap point "${token}"`);
    return null;
}

export function parseSnapPoints(text) {
    const points = [];
    for (const token of text.split(WHITESPACE)) {
        if (!token) continue;
        const point = snapPointFor(token);
        if (point) points.push(point);
    }
    return points;
}
