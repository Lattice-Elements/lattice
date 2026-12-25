import { parseSnapPoints } from './snapPoints.js';

class PointSnapper {
    constructor(text) {
        this.points = parseSnapPoints(text);
    }

    snap({ pos, size, snapThreshold }) {
        let snapped = pos;
        let closest = Infinity;
        for (const point of this.points) {
            const candidate = point.nearest(pos, size);
            const distance = Math.abs(pos - candidate);
            if (distance > snapThreshold || distance >= closest) continue;
            snapped = candidate;
            closest = distance;
        }
        return snapped;
    }
}

class FunctionSnapper {
    constructor(snap) {
        this.snapFunction = snap;
    }

    snap(request) {
        return this.snapFunction(request) ?? request.pos;
    }
}

export function snapperFor(snap) {
    const Snapper = typeof snap === 'function' ? FunctionSnapper : PointSnapper;
    return new Snapper(snap);
}
