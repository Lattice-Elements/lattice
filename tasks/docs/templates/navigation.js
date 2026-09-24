/**
 * Templates for the sidebar navigation.
 *
 * Pages are grouped by their `group` field. The link matching
 * the current page gets `aria-current="page"`, and pages with
 * a `tag` show it in a <code> pill.
 */

export function renderNavigationLink({ slug, title, tag, isCurrentPage }) {
    const currentPageMarker = isCurrentPage ? ' aria-current="page"' : '';
    const tagMarker = tag ? ` <code>${tag}</code>` : '';

    return `<a href="./${slug}.html"${currentPageMarker}>${title}${tagMarker}</a>`;
}

export function renderNavigationGroup({ groupName, linksHtml }) {
    return (
        `<div class="nav-group">` +
        `<h2>${groupName}</h2>` +
        `${linksHtml}` +
        `</div>`
    );
}

export function renderNavigation(groupsHtml) {
    return groupsHtml.join('\n');
}
