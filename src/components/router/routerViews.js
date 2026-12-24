export function isView(element) {
    return Boolean(customElements.get(element.localName)?.isView);
}

export function viewsOf(router) {
    return [...router.children].filter(isView);
}

export function viewValue(view) {
    return view?.getAttribute('value') ?? null;
}
