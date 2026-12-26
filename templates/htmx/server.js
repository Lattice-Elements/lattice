import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const PORT = Number(process.env.PORT ?? 3000);
const HOST = process.env.HOST ?? '127.0.0.1';

const STATIC_ASSETS = new Map([
    ['/vendor/lattice.min.js', {
        file: resolve('node_modules/@lattice-elements/lattice/dist/lattice.min.js'),
        type: 'text/javascript; charset=utf-8',
    }],
    ['/vendor/lattice-dark.css', {
        file: resolve('node_modules/@lattice-elements/lattice/dist/css/theme/lattice-dark.css'),
        type: 'text/css; charset=utf-8',
    }],
    ['/vendor/htmx.min.js', {
        file: resolve('node_modules/htmx.org/dist/htmx.min.js'),
        type: 'text/javascript; charset=utf-8',
    }],
]);

const PRIORITY_COLORS = {
    high: 'danger',
    medium: 'warning',
    low: 'neutral',
};

function escapeHtml(value) {
    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll('\'', '&#39;');
}

function renderTaskCard(title, priority) {
    const color = PRIORITY_COLORS[priority] ?? 'neutral';
    return `
      <ltc-card class="task-card">
        <div class="row">
          <span>${escapeHtml(title)}</span>
          <ltc-badge color="${color}" pill>${escapeHtml(priority)}</ltc-badge>
        </div>
      </ltc-card>
    `;
}

function renderPage() {
    return `<!doctype html>
<html lang="en" class="ltc-theme-dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Lattice + HTMX</title>
    <link rel="stylesheet" href="/vendor/lattice-dark.css" />
    <script defer src="/vendor/lattice.min.js"></script>
    <script defer src="/vendor/htmx.min.js"></script>
    <style>
      body {
        margin: 0;
        min-height: 100vh;
        background: var(--ltc-color-neutral-50);
        color: var(--ltc-color-neutral-900);
        font-family: var(--ltc-font-sans);
      }

      main {
        max-width: 36rem;
        margin: 0 auto;
        padding: 2.5rem 1.25rem;
        display: grid;
        gap: 1.25rem;
      }

      .row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
      }

      .stack {
        display: grid;
        gap: 0.875rem;
      }
    </style>
  </head>
  <body>
    <main>
      <header class="row">
        <h1>Lattice + HTMX</h1>
        <ltc-button
          id="load-announcement"
          variant="outline"
          size="small"
          hx-get="/announcement"
          hx-target="#banner"
          hx-swap="innerHTML"
        >
          Check status
        </ltc-button>
      </header>

      <div id="banner"></div>

      <ltc-card>
        <div data-slot="header"><strong>Add task (server-rendered fragment)</strong></div>
        <form
          id="task-form"
          class="stack"
          hx-post="/tasks"
          hx-target="#task-list"
          hx-swap="beforeend"
          hx-on::after-request="this.reset()"
        >
          <ltc-input
            id="task-title"
            name="title"
            label="Task title"
            placeholder="Ship v1.0 starter templates"
            required
          ></ltc-input>

          <ltc-select id="task-priority" name="priority" label="Priority" value="medium">
            <ltc-option value="high">High</ltc-option>
            <ltc-option value="medium">Medium</ltc-option>
            <ltc-option value="low">Low</ltc-option>
          </ltc-select>

          <div>
            <ltc-button id="add-task-btn" type="submit" color="primary">Add task</ltc-button>
          </div>
        </form>
      </ltc-card>

      <section id="task-list" class="stack">
        ${renderTaskCard('Review light-DOM CSS layers', 'high')}
      </section>
    </main>
  </body>
</html>`;
}

async function readBody(request) {
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    return Buffer.concat(chunks).toString('utf8');
}

const server = createServer(async (request, response) => {
    const url = new URL(request.url ?? '/', `http://${HOST}`);

    const asset = STATIC_ASSETS.get(url.pathname);
    if (asset) {
        try {
            const content = await readFile(asset.file);
            response.writeHead(200, { 'Content-Type': asset.type });
            response.end(content);
        } catch {
            response.writeHead(404).end('Not found');
        }
        return;
    }

    if (request.method === 'GET' && url.pathname === '/') {
        response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        response.end(renderPage());
        return;
    }

    if (request.method === 'GET' && url.pathname === '/announcement') {
        response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        response.end(`
          <ltc-alert id="server-alert" color="primary" open closable>
            All systems operational — swapped directly via HTMX with zero JS glue.
          </ltc-alert>
        `);
        return;
    }

    if (request.method === 'POST' && url.pathname === '/tasks') {
        const params = new URLSearchParams(await readBody(request));
        const title = (params.get('title') ?? '').trim() || 'Untitled task';
        const priority = params.get('priority') ?? 'medium';
        response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        response.end(renderTaskCard(title, priority));
        return;
    }

    response.writeHead(404).end('Not found');
});

server.listen(PORT, HOST, () => {
    const address = server.address();
    console.log(`Listening on http://${HOST}:${address.port}`);
});
