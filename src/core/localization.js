import english from './translations/en.js';

const FALLBACK = english.$code;
const translations = new Map([[FALLBACK, english]]);
const localizedComponents = new Set();

function normalized(code) {
    return code.toLowerCase();
}

function nearestLang(element) {
    const owner = element.closest('[lang]');
    if (owner) return owner.lang;
    const host = element.getRootNode().host;
    return host ? nearestLang(host) : '';
}

function languageOf(element) {
    return normalized(nearestLang(element) || FALLBACK);
}

function lookup(language, key) {
    for (const code of [language, language.split('-')[0], FALLBACK]) {
        const value = translations.get(code)?.[key];
        if (value !== undefined) return value;
    }
    return key;
}

function termFor(element, key) {
    if (translations.size === 1) return translations.get(FALLBACK)[key] ?? key;
    return lookup(languageOf(element), key);
}

export function translate(element, key, ...args) {
    const value = termFor(element, key);
    return typeof value === 'function' ? value(...args) : value;
}

export function trackLocalized(className) {
    localizedComponents.add(className);
}

export function refreshTranslations(root = globalThis.document) {
    if (!localizedComponents.size) return;
    const selector = [...localizedComponents].map(name => `.${name}`).join(', ');
    for (const host of root.querySelectorAll(selector))
        host.presenter?.applyTerms();
    for (const shadowHost of root.querySelectorAll('.ltc-shadow'))
        refreshTranslations(shadowHost.shadowRoot);
}

export function registerTranslation(...added) {
    for (const translation of added) {
        const code = normalized(translation.$code);
        translations.set(code, { ...translations.get(code), ...translation });
    }
    refreshTranslations();
}
