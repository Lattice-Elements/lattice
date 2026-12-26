/**
 * Templates for the sidebar navigation.
 *
 * Pages are grouped by their `group` field, and each link points to
 * the page's `href`. The link matching
 * the current page gets `aria-current="page"`, and pages with
 * a `tag` show it in a <code> pill.
 */

import { escapeHtml } from './html.js';

export function renderNavigationLink({ href, title, tag, isCurrentPage }) {
    const currentPageMarker = isCurrentPage ? ' aria-current="page"' : '';
    const tagMarker = tag ? ` <code>${tag}</code>` : '';

    return `<a href="./${href}"${currentPageMarker}>${title}${tagMarker}</a>`;
}

export function renderNavigationChildren(linksHtml) {
    return `<div class="nav-children">${linksHtml}</div>`;
}

export function renderNavigationGroup({ groupName, linksHtml }) {
    return (
        `<div class="nav-group">`
        + `<h2>${groupName}</h2>`
        + `${linksHtml}`
        + `</div>`
    );
}

export function renderNavigation(groupsHtml) {
    return groupsHtml.join('\n');
}

function pageHref(page) {
    if (page.href) return page.href;
    return page.slug === 'index' ? '' : page.slug;
}

function renderPageNavLink(page, currentSlug) {
    return renderNavigationLink({
        href: pageHref(page),
        title: escapeHtml(page.title),
        tag: page.tag ?? '',
        isCurrentPage: page.slug === currentSlug,
    });
}

function renderNavEntry(page, pagesInGroup, currentSlug) {
    const link = renderPageNavLink(page, currentSlug);
    const children = pagesInGroup.filter((child) => child.parent === page.slug);
    if (!children.length) return link;
    const childLinks = children
        .map((child) => renderPageNavLink(child, currentSlug))
        .join('\n');
    return `${link}\n${renderNavigationChildren(childLinks)}`;
}

export function buildNavigation(pages, currentSlug) {
    const groups = [...new Set(pages.map((page) => page.group))];

    const groupsHtml = groups.map((groupName) => {
        const pagesInGroup = pages.filter((page) => page.group === groupName);
        const topLevel = pagesInGroup.filter((page) => !page.parent);
        const linksHtml = topLevel
            .map((page) => renderNavEntry(page, pagesInGroup, currentSlug))
            .join('\n');

        return renderNavigationGroup({
            groupName: escapeHtml(groupName),
            linksHtml,
        });
    });

    return renderNavigation(groupsHtml);
}
