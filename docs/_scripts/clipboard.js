// Clipboard helper shared by the docs client scripts.
//
// Both the static copy buttons (see ./highlight.js) and the playground
// editor copy button (see ./playground.js) copy plain text with a
// textarea fallback for contexts without the async Clipboard API.

export async function copyText(value) {
    try {
        await navigator.clipboard.writeText(value);
        return;
    } catch {
        // Clipboard API unavailable (e.g. insecure context): fall back below.
    }
    const fallback = document.createElement('textarea');
    fallback.value = value;
    document.body.appendChild(fallback);
    fallback.select();
    try {
        document.execCommand('copy');
    } catch {
        // Best effort; the static snippet stays visible for manual copying.
    }
    fallback.remove();
}
