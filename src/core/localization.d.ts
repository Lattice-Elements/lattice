import type { Translation } from '../types.js';

export function translate(element: Element, key: string, ...args: unknown[]): string;

export function trackLocalized(className: string): void;

export function refreshTranslations(root?: ParentNode): void;

export function registerTranslation(...translations: Translation[]): void;
