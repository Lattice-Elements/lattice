const THEME_STORAGE_KEY = 'lattice-docs-theme';
const MOBILE_MEDIA_QUERY = '(max-width: 48rem)';
const HIDDEN_CLASS = 'is-hidden';

function getStoredTheme() {
    try {
        return window.localStorage.getItem(THEME_STORAGE_KEY) ?? 'dark';
    } catch {
        return 'dark';
    }
}

function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle('ltc-theme-dark', theme === 'dark');
    document.documentElement.classList.toggle('ltc-theme-light', theme === 'light');
    for (const link of document.querySelectorAll('link[data-theme]'))
        link.disabled = link.dataset.theme !== theme;
    try {
        window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
        // Private browsing still gets the theme for this page load.
    }
}

function initTheme(toggle) {
    applyTheme(getStoredTheme());
    toggle.addEventListener('click', () => {
        applyTheme(getStoredTheme() === 'dark' ? 'light' : 'dark');
    });
}

function matchesSearch(link, query) {
    return !query || link.textContent.toLowerCase().includes(query);
}

function hasVisibleLink(group) {
    const links = [...group.querySelectorAll('a')];
    return links.some((link) => !link.classList.contains(HIDDEN_CLASS));
}

function initSearch(input) {
    const links = [...document.querySelectorAll('#navigation a')];
    const groups = [...document.querySelectorAll('#navigation .nav-group')];

    input.addEventListener('input', () => {
        const query = input.value.trim().toLowerCase();
        for (const link of links)
            link.classList.toggle(HIDDEN_CLASS, !matchesSearch(link, query));
        for (const group of groups) {
            const hidden = Boolean(query) && !hasVisibleLink(group);
            group.classList.toggle(HIDDEN_CLASS, hidden);
        }
    });

    input.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter') return;
        const firstVisible = document.querySelector('#navigation a:not(.is-hidden)');
        if (!firstVisible) return;
        event.preventDefault();
        window.location.href = firstVisible.href;
    });
}

function initSidebar(toggle, sidebar) {
    toggle.addEventListener('click', () => {
        const isOpen = document.body.classList.toggle('sidebar-open');
        toggle.setAttribute('aria-expanded', String(isOpen));
    });

    document.getElementById('navigation')?.addEventListener('click', (event) => {
        if (!event.target.closest('a')) return;
        if (!window.matchMedia(MOBILE_MEDIA_QUERY).matches) return;
        document.body.classList.remove('sidebar-open');
        toggle.setAttribute('aria-expanded', 'false');
    });
}

const themeToggle = document.getElementById('theme-toggle');
if (themeToggle) initTheme(themeToggle);

const navSearch = document.getElementById('nav-search');
if (navSearch) initSearch(navSearch);

const menuToggle = document.getElementById('menu-toggle');
const sidebar = document.getElementById('sidebar');
if (menuToggle && sidebar) initSidebar(menuToggle, sidebar);
