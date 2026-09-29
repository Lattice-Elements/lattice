function compactPoint(point) {
    if (!point) return null;
    const { rawSamples, ...summary } = point;
    return summary;
}

export function compactCapacityResult(result) {
    return {
        id: result.id,
        component: result.component,
        implementation: result.implementation,
        status: result.status,
        reason: result.reason,
        error: result.error?.split('\n')[0],
        thresholdMs: result.thresholdMs,
        passingCountLowerBound: result.passingCountLowerBound,
        failingCountUpperBound: result.failingCountUpperBound,
        passing: compactPoint(result.passing),
        failing: compactPoint(result.failing),
        historyUsed: result.historyUsed
    };
}
