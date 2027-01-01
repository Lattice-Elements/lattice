const THEME_STORAGE_KEY = 'lattice-docs-theme';
const MOBILE_MEDIA_QUERY = '(max-width: 48rem)';
const HIDDEN_CLASS = 'is-hidden';
const EDITABLE_SELECTOR = 'input, textarea, [contenteditable]';
const TOC_ACTIVE_OFFSET = 140;

function getStoredTheme() {
    try {
        return window.localStorage.getItem(THEME_STORAGE_KEY) ?? 'dark';
    } catch {
        return 'dark';
    }
}

function setButtonText(control, text) {
    control.closest('ltc-button').text = text;
}

function updateThemeToggle(toggle, theme) {
    if (!toggle) return;
    const next = theme === 'dark' ? 'light' : 'dark';
    const label = next === 'light' ? 'Light theme' : 'Dark theme';
    setButtonText(toggle, label);
    toggle.setAttribute('aria-label', `Switch to ${next} theme`);
}

function applyTheme(theme, toggle) {
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle('ltc-theme-dark', theme === 'dark');
    document.documentElement.classList.toggle('ltc-theme-light', theme === 'light');
    for (const link of document.querySelectorAll('link[data-theme]'))
        link.disabled = link.dataset.theme !== theme;
    updateThemeToggle(toggle, theme);
    try {
        window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
        return;
    }
}

function initTheme(toggle) {
    applyTheme(getStoredTheme(), toggle);
    toggle.addEventListener('click', () => {
        const next = getStoredTheme() === 'dark' ? 'light' : 'dark';
        applyTheme(next, toggle);
    });
}

function matchesSearch(link, query) {
    return !query || link.textContent.toLowerCase().includes(query);
}

function hasVisibleLink(group) {
    const links = [...group.querySelectorAll('a')];
    return links.some((link) => !link.classList.contains(HIDDEN_CLASS));
}

function formatSearchStatus(query, count) {
    if (!query) return '';
    const unit = count === 1 ? 'page' : 'pages';
    return `${count} ${unit} found`;
}

function isSlashShortcut(event) {
    if (event.key !== '/') return false;
    if (event.ctrlKey || event.metaKey || event.altKey) return false;
    return !event.target?.closest(EDITABLE_SELECTOR);
}

function setSidebarOpen(toggle, open) {
    document.body.classList.toggle('sidebar-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    setButtonText(toggle, open ? 'Close' : 'Menu');
}

function initSearch(input, menuToggle) {
    const links = [...document.querySelectorAll('#navigation a')];
    const groups = [...document.querySelectorAll('#navigation .nav-group')];
    const status = document.getElementById('search-status');

    input.addEventListener('input', () => {
        const query = input.value.trim().toLowerCase();
        let visibleCount = 0;
        for (const link of links) {
            const matched = matchesSearch(link, query);
            link.classList.toggle(HIDDEN_CLASS, !matched);
            if (matched) visibleCount += 1;
        }
        for (const group of groups) {
            const hidden = Boolean(query) && !hasVisibleLink(group);
            group.classList.toggle(HIDDEN_CLASS, hidden);
        }
        if (status) status.textContent = formatSearchStatus(query, visibleCount);
    });

    input.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter') return;
        const firstVisible = document.querySelector('#navigation a:not(.is-hidden)');
        if (!firstVisible) return;
        event.preventDefault();
        window.location.href = firstVisible.href;
    });

    document.addEventListener('keydown', (event) => {
        if (!isSlashShortcut(event)) return;
        event.preventDefault();
        if (menuToggle && window.matchMedia(MOBILE_MEDIA_QUERY).matches)
            setSidebarOpen(menuToggle, true);
        input.focus();
    });
}

function initSidebar(toggle) {
    toggle.addEventListener('click', () => {
        const open = !document.body.classList.contains('sidebar-open');
        setSidebarOpen(toggle, open);
    });

    document.getElementById('navigation')?.addEventListener('click', (event) => {
        if (!event.target.closest('a')) return;
        if (!window.matchMedia(MOBILE_MEDIA_QUERY).matches) return;
        setSidebarOpen(toggle, false);
    });

    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        if (!document.body.classList.contains('sidebar-open')) return;
        setSidebarOpen(toggle, false);
        toggle.focus();
    });
}

function findCurrentSection(sections) {
    let active = sections[0];
    for (const section of sections) {
        if (section.getBoundingClientRect().top > TOC_ACTIVE_OFFSET) break;
        active = section;
    }
    return active;
}

function initTocScrollSpy() {
    const links = [...document.querySelectorAll('.toc a[href^="#"]')];
    const sections = links
        .map((link) => document.getElementById(link.hash.slice(1)))
        .filter(Boolean);
    if (!sections.length) return;

    function update() {
        const active = findCurrentSection(sections);
        const activeHash = `#${active.id}`;
        for (const link of links) {
            if (link.hash === activeHash) {
                link.setAttribute('aria-current', 'location');
                continue;
            }
            link.removeAttribute('aria-current');
        }
    }

    let pending = false;
    window.addEventListener('scroll', () => {
        if (pending) return;
        pending = true;
        window.requestAnimationFrame(() => {
            update();
            pending = false;
        });
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
}

const themeToggle = document.getElementById('theme-toggle');
if (themeToggle) initTheme(themeToggle);

const menuToggle = document.getElementById('menu-toggle');
const sidebar = document.getElementById('sidebar');
if (menuToggle && sidebar) initSidebar(menuToggle);

const navSearch = document.getElementById('nav-search');
if (navSearch) initSearch(navSearch, menuToggle);

initTocScrollSpy();
