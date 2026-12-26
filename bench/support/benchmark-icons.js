const icons = {
    check: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path d="m3 8 3 3 7-7" fill="none" stroke="currentColor"/></svg>',
    circle: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><circle cx="8" cy="8" r="5" fill="none" stroke="currentColor"/></svg>'
};

export function benchmarkIconUrl(name) {
    return `data:image/svg+xml,${encodeURIComponent(icons[name])}`;
}
