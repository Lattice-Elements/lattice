function isPositiveInteger(value) {
    return Number.isSafeInteger(value) && value >= 1;
}

function isNonEmptyString(value) {
    return typeof value === 'string' && Boolean(value.trim());
}

function isFunction(value) {
    return typeof value === 'function';
}

function optional(check) {
    return value => value === undefined || check(value);
}

const SCENARIO_CONTRACT = {
    name: isNonEmptyString,
    run: isFunction,
    iterations: optional(isPositiveInteger),
    operationsPerRun: optional(isPositiveInteger),
    batchSize: optional(isPositiveInteger),
    metric: optional(isNonEmptyString),
    setup: optional(isFunction),
    teardown: optional(isFunction),
};

function isScenario(scenario) {
    if (!scenario || typeof scenario !== 'object' || Array.isArray(scenario))
        return false;
    return Object.entries(SCENARIO_CONTRACT)
        .every(([key, check]) => check(scenario[key]));
}

function validateScenarios(scenarios) {
    for (const { scenario, file } of scenarios) {
        if (!isScenario(scenario))
            throw new Error(`Invalid benchmark scenario contract: ${file}`);
    }
}

function selectScenarios(scenarios, filter) {
    const selected = scenarios.filter(({ scenario }) => {
        return scenario.name.includes(filter);
    });
    if (!selected.length)
        throw new Error(`No benchmark scenarios match ${JSON.stringify(filter)}`);
    return selected;
}

function planScenario(scenario, config) {
    const iterations = config.iterations
        ?? scenario.iterations
        ?? config.defaultIterations;
    const operationsPerRun = scenario.operationsPerRun ?? 1;
    return { iterations, operationsPerRun, operations: iterations * operationsPerRun };
}

function isIterationOverride(scenario, config) {
    if (config.iterations === undefined || scenario.iterations === undefined)
        return false;
    return config.iterations !== scenario.iterations;
}

async function repeat(scenario, context, iterations) {
    for (let iteration = 0; iteration < iterations; iteration++)
        await scenario.run(context);
}

async function measure(scenario, context, plan, config) {
    for (let batch = 0; batch < config.warmup; batch++)
        await repeat(scenario, context, plan.iterations);
    const rawSamples = [];
    for (let sample = 0; sample < config.samples; sample++) {
        const start = performance.now();
        await repeat(scenario, context, plan.iterations);
        rawSamples.push((performance.now() - start) / plan.operations);
    }
    return rawSamples;
}

async function runScenario({ scenario, file }, config) {
    const plan = planScenario(scenario, config);
    let context;
    try {
        context = await scenario.setup?.();
        const rawSamples = await measure(scenario, context, plan, config);
        return {
            name: scenario.name,
            file,
            metric: scenario.metric ?? 'operation',
            batchSize: scenario.batchSize,
            iterations: plan.iterations,
            operationsPerRun: plan.operationsPerRun,
            operations: plan.operations,
            iterationsOverridden: isIterationOverride(scenario, config),
            rawSamples
        };
    } finally {
        await scenario.teardown?.(context);
    }
}

function describeEnvironment() {
    return {
        userAgent: navigator.userAgent,
        hardwareConcurrency: navigator.hardwareConcurrency,
        viewport: { width: innerWidth, height: innerHeight },
        timeOrigin: performance.timeOrigin
    };
}

export async function runBenchmarks(scenarios, config) {
    validateScenarios(scenarios);
    const results = [];
    for (const entry of selectScenarios(scenarios, config.filter))
        results.push(await runScenario(entry, config));
    return { results, environment: describeEnvironment() };
}
