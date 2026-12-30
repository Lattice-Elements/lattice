export type SsrAttributeValue = string | number | boolean | null | undefined;

export interface SsrRenderOptions {
    attrs?: Record<string, SsrAttributeValue>;
    body?: string;
    text?: string;
    slots?: Record<string, string | undefined>;
    id?: string;
    control?: Record<string, SsrAttributeValue>;
}

export declare const supportedSsrTags: readonly string[];

export declare function render(tag: string, options?: SsrRenderOptions): string;
export declare function escapeHtml(value: unknown): string;
