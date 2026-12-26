function isPositiveInteger(value) {
    return Number.isSafeInteger(value) && value >= 1;
}

function isNonEmptyString(value) {
    return typeof value === 'string' && Boolean(value.trim());
}

function isFunction(value) {
    return typeof value === 'function';
}

function isStringArray(value) {
    return Array.isArray(value) && value.every(isNonEmptyString);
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
    requires: optional(isStringArray),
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

function scenarioMatcher(config) {
    if (!config.names) return scenario => scenario.name.includes(config.filter);
    const names = new Set(config.names);
    return scenario => names.has(scenario.name);
}

function selectScenarios(scenarios, config) {
    const matches = scenarioMatcher(config);
    const selected = scenarios.filter(({ scenario }) => matches(scenario));
    if (!selected.length) {
        const selection = config.names ?? config.filter;
        throw new Error(`No benchmark scenarios match ${JSON.stringify(selection)}`);
    }
    return selected;
}

function planScenario(scenario, config) {
    const iterations = config.iterations
        ?? config.iterationPlan?.[scenario.name]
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

async function timeBatch(scenario, context, iterations) {
    const start = performance.now();
    await repeat(scenario, context, iterations);
    return performance.now() - start;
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

async function withContext(scenario, use) {
    let context;
    try {
        context = await scenario.setup?.();
        return await use(context);
    } finally {
        await scenario.teardown?.(context);
    }
}

async function runScenario({ scenario, file }, config) {
    const plan = planScenario(scenario, config);
    const rawSamples = await withContext(scenario, context => {
        return measure(scenario, context, plan, config);
    });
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
}

function withTimeout(promise, timeout, name) {
    let timer;
    const expired = new Promise((_, reject) => {
        timer = setTimeout(() => {
            reject(new Error(`${name} timed out after ${timeout} ms`));
        }, timeout);
    });
    return Promise.race([promise, expired]).finally(() => clearTimeout(timer));
}

function assertDefined(scenario) {
    const missing = (scenario.requires ?? []).filter(tag => !customElements.get(tag));
    if (missing.length) throw new Error(`Requires undefined ${missing.join(', ')}`);
}

async function runScenarioTolerantly(entry, config) {
    const { name } = entry.scenario;
    try {
        assertDefined(entry.scenario);
        return await withTimeout(runScenario(entry, config), config.scenarioTimeout, name);
    } catch (error) {
        return { name, file: entry.file, error: String(error?.message ?? error) };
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
    const run = config.tolerateErrors ? runScenarioTolerantly : runScenario;
    const results = [];
    for (const entry of selectScenarios(scenarios, config))
        results.push(await run(entry, config));
    return { results, environment: describeEnvironment() };
}

async function growIterations(scenario, context, start, config) {
    let iterations = start;
    let elapsed = await timeBatch(scenario, context, iterations);
    while (elapsed < config.targetSampleMs / 4 && iterations < config.maxIterations) {
        iterations = Math.min(iterations * 10, config.maxIterations);
        elapsed = await timeBatch(scenario, context, iterations);
    }
    return { iterations, elapsed };
}

async function calibrateScenario(scenario, config) {
    const start = planScenario(scenario, config).iterations;
    return withContext(scenario, async context => {
        await repeat(scenario, context, start);
        const { iterations, elapsed } = await growIterations(scenario, context, start, config);
        const scaled = Math.ceil(iterations * config.targetSampleMs / Math.max(elapsed, 0.001));
        return Math.min(Math.max(scaled, start), config.maxIterations);
    });
}

export async function calibrateBenchmarks(scenarios, config) {
    validateScenarios(scenarios);
    const plan = {};
    for (const { scenario } of selectScenarios(scenarios, config))
        plan[scenario.name] = await calibrateScenario(scenario, config);
    return plan;
}
