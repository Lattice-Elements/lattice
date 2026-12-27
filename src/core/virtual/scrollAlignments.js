function nearest(item, view) {
    if (item.start < view.start) return item.start;
    const overflow = item.end - view.end;
    return overflow > 0 ? view.start + overflow : view.start;
}

export const SCROLL_ALIGNMENTS = {
    nearest,
    start: item => item.start,
    end: (item, view) => item.end - view.size,
    center: (item, view) => (item.start + item.end - view.size) / 2,
};
