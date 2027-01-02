import { gzipSync } from 'node:zlib';
import esbuild from 'esbuild';
import { flatCssPlugin, textAssetLoaders } from '../esbuild.js';
import { escapeHtml } from './templates/html.js';

const KILOBYTE = 1024;
const FLOATING_UI_MARKER = '@floating-ui/dom';
const COMPONENT_INPUT_PATTERN = /^src\/components\/([^/]+)\/Lattice[^/]+\.js$/;
const RELATIVE_PREFIX_PATTERN = /^\.\//;
const TAG_PREFIX_PATTERN = /^ltc-/;

const COMPONENT_ONLY_PLUGIN = {
    name: 'component-only-externals',
    setup(build) {
        build.onResolve({ filter: /.*/ }, (args) => {
            if (args.kind === 'entry-point') return null;
            if (args.path.startsWith('./') || args.path.endsWith('.css')) return null;
            return { path: args.path, external: true };
        });
    },
};

function formatKilobytes(bytes) {
    return `${(bytes / KILOBYTE).toFixed(1)} KB`;
}

function measureBytes(contents) {
    return {
        raw: contents.length,
        gzip: gzipSync(contents).length,
    };
}

async function bundleEntry(entryPoint, options = {}) {
    const result = await esbuild.build({
        entryPoints: [entryPoint],
        bundle: true,
        format: 'esm',
        minify: true,
        write: false,
        metafile: Boolean(options.metafile),
        target: ['es2022'],
        loader: textAssetLoaders,
        plugins: [flatCssPlugin, ...options.plugins ?? []],
    });
    return {
        ...measureBytes(result.outputFiles[0].contents),
        inputs: result.metafile ? Object.keys(result.metafile.inputs) : [],
    };
}

function extractDependencies(inputs, ownSlug) {
    const dependencies = [];
    for (const input of inputs) {
        const match = input.match(COMPONENT_INPUT_PATTERN);
        if (match && match[1] !== ownSlug)
            dependencies.push(`ltc-${match[1]}`);
    }
    dependencies.sort();
    if (inputs.some((input) => input.includes(FLOATING_UI_MARKER)))
        dependencies.push(FLOATING_UI_MARKER);
    return dependencies;
}

async function measureComponent(doc) {
    const slug = doc.tag.replace(TAG_PREFIX_PATTERN, '');
    const entryPoint = `src/${doc.specifier.replace(RELATIVE_PREFIX_PATTERN, '')}`;
    const [standalone, componentOnly] = await Promise.all([
        bundleEntry(entryPoint, { metafile: true }),
        bundleEntry(entryPoint, { plugins: [COMPONENT_ONLY_PLUGIN] }),
    ]);
    return {
        slug,
        tag: doc.tag,
        name: doc.name,
        componentOnly,
        standalone,
        dependencies: extractDependencies(standalone.inputs, slug),
    };
}

function renderSummaryRow(label, entry, size) {
    return (
        `<tr><td>${escapeHtml(label)}</td>`
        + `<td><code>${escapeHtml(entry)}</code></td>`
        + `<td>${formatKilobytes(size.raw)}</td>`
        + `<td><strong>${formatKilobytes(size.gzip)}</strong></td></tr>`
    );
}

function renderDependencyList(dependencies) {
    if (!dependencies.length) return '&mdash;';
    return dependencies.map((name) => `<code>${escapeHtml(name)}</code>`).join(', ');
}

function renderComponentRow(entry) {
    return (
        `<tr><td><a href="./${escapeHtml(entry.slug)}">`
        + `<code>${escapeHtml(entry.tag)}</code></a></td>`
        + `<td>${formatKilobytes(entry.componentOnly.gzip)}</td>`
        + `<td><strong>${formatKilobytes(entry.standalone.gzip)}</strong></td>`
        + `<td>${formatKilobytes(entry.standalone.raw)}</td>`
        + `<td>${renderDependencyList(entry.dependencies)}</td></tr>`
    );
}

export async function renderBundleSizesHtml(componentDocs) {
    const [
        fullBundle,
        coreRuntime,
        darkTheme,
        lightTheme,
        ...components
    ] = await Promise.all([
        bundleEntry('src/all.js'),
        bundleEntry('src/core/LatticeComponent.js'),
        bundleEntry('src/theme/lattice-dark.css'),
        bundleEntry('src/theme/lattice-light.css'),
        ...componentDocs.map(measureComponent),
    ]);

    const summaryRows = [
        renderSummaryRow(
            `Full bundle (all ${components.length} components + CSS + @floating-ui/dom)`,
            '@lattice-elements/lattice/all',
            fullBundle,
        ),
        renderSummaryRow(
            'Shared component runtime',
            'src/core/LatticeComponent.js',
            coreRuntime,
        ),
        renderSummaryRow(
            'Dark theme stylesheet',
            '@lattice-elements/lattice/theme/lattice-dark.css',
            darkTheme,
        ),
        renderSummaryRow(
            'Light theme stylesheet',
            '@lattice-elements/lattice/theme/lattice-light.css',
            lightTheme,
        ),
    ];

    const summaryTable = (
        `<div class="table-scroll" tabindex="0">\n<table>\n`
        + `<thead><tr><th>Artifact</th><th>Entry point</th>`
        + `<th>Minified</th><th>Gzipped</th></tr></thead>\n`
        + `<tbody>\n${summaryRows.join('\n')}\n</tbody>\n`
        + `</table>\n</div>`
    );

    const componentRows = components.map(renderComponentRow);
    const componentTable = (
        `<div class="table-scroll" tabindex="0">\n<table class="bundle-sizes-table">\n`
        + `<thead><tr><th>Component</th><th>Component only (gzip)</th>`
        + `<th>Standalone (gzip)</th><th>Standalone (min)</th>`
        + `<th>Bundled dependencies</th></tr></thead>\n`
        + `<tbody>\n${componentRows.join('\n')}\n</tbody>\n`
        + `</table>\n</div>`
    );

    const note = (
        '<p><strong>Component only</strong> measures the component element, presenter, '
        + 'and component CSS by themselves. <strong>Standalone</strong> measures '
        + 'importing that component alone into a fresh bundle, including the shared '
        + 'runtime, any internal Lattice dependencies, and '
        + '<code>@floating-ui/dom</code> when used. When you import multiple '
        + 'components, the shared runtime and dependencies are paid once.</p>'
    );

    return (
        `${summaryTable}\n`
        + `<h2 id="per-component-sizes">Per-component sizes</h2>\n`
        + `${note}\n`
        + `${componentTable}`
    );
}
