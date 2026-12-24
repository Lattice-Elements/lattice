const DURATION = /^\s*(\d*\.?\d+)(ms|s)\s*$/;
const MILLISECONDS_PER_UNIT = { ms: 1, s: 1000 };

export function parseDuration(text) {
    const match = DURATION.exec(text);
    if (!match) return 0;
    return Number(match[1]) * MILLISECONDS_PER_UNIT[match[2]];
}
