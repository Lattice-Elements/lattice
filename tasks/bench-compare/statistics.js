export function median(values) {
    const sorted = [...values].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    if (sorted.length % 2) return sorted[middle];
    return (sorted[middle - 1] + sorted[middle]) / 2;
}

function normalCdf(z) {
    const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2);
    const polynomial = t * (0.254829592 + t * (-0.284496736
        + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
    const erf = 1 - polynomial * Math.exp(-(z * z) / 2);
    return z >= 0 ? (1 + erf) / 2 : (1 - erf) / 2;
}

function tieEnd(values, start) {
    let end = start + 1;
    while (end < values.length && values[end].value === values[start].value) end++;
    return end;
}

function countFirst(values, start, end) {
    return values.slice(start, end).filter(entry => entry.first).length;
}

function rankGroups(first, second) {
    const values = [
        ...first.map(value => ({ value, first: true })),
        ...second.map(value => ({ value, first: false }))
    ].sort((a, b) => a.value - b.value);
    let firstRankSum = 0;
    let tieTerm = 0;
    for (let start = 0; start < values.length;) {
        const end = tieEnd(values, start);
        const count = end - start;
        firstRankSum += countFirst(values, start, end) * (start + end + 1) / 2;
        tieTerm += count ** 3 - count;
        start = end;
    }
    return { firstRankSum, tieTerm };
}

export function greaterPValue(first, second) {
    const n1 = first.length;
    const n2 = second.length;
    const n = n1 + n2;
    const { firstRankSum, tieTerm } = rankGroups(first, second);
    const u = firstRankSum - n1 * (n1 + 1) / 2;
    const variance = n1 * n2 / 12 * ((n + 1) - tieTerm / (n * (n - 1)));
    if (variance <= 0) return 1;
    const z = (u - n1 * n2 / 2 - 0.5) / Math.sqrt(variance);
    return 1 - normalCdf(z);
}
