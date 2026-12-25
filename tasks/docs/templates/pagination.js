import { escapeHtml } from './html.js';

function renderPaginationLink(page, direction, label) {
    if (!page) return '<span aria-hidden="true"></span>';
    return (
        `<a class="${direction}-page" href="./${page.slug}.html">`
        + `<span>${label}</span>`
        + `${escapeHtml(page.title)}`
        + `</a>`
    );
}

export function renderPagination({ previousPage, nextPage }) {
    if (!previousPage && !nextPage) return '';
    return (
        `<nav class="page-pagination" aria-label="Previous and next pages">\n`
        + `    ${renderPaginationLink(previousPage, 'prev', 'Previous')}\n`
        + `    ${renderPaginationLink(nextPage, 'next', 'Next')}\n`
        + `</nav>`
    );
}
