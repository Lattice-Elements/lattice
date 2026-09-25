import { parseArgs } from 'node:util';
import { startDocsServer } from './server.js';

// Serves the built docs site out of build/docs/ (run `npm run build:docs` first).
// The /lattice/ prefix is stripped like in tasks/docs/test.js, so a local
// preview matches GitHub Pages project-site hosting.
const { values } = parseArgs({
    options: { port: { type: 'string', default: '8081' } },
});

const { base } = await startDocsServer({ port: Number(values.port) });
console.log(`[docs] ${base}`);
