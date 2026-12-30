export interface PropertyCodec<Read = any, Write = any> {
    read(value: any): Read;
    write(value: any): Write;
}

export declare const identity: PropertyCodec<string | null, string | null>;
export declare const attributePresence: PropertyCodec<boolean, '' | null>;
export declare const booleanValue: PropertyCodec<boolean, boolean>;
export declare const enumeratedBoolean: PropertyCodec<boolean, 'true' | 'false' | null>;
export declare const wordList: PropertyCodec<string[], string | null>;
export declare function numberValue(defaultValue?: number): PropertyCodec<number, number>;
export declare function optionalNumber(
    defaultValue?: number | null
): PropertyCodec<number | null | undefined, number | null>;
export declare function fallback<T>(defaultValue: T): PropertyCodec<string | T, string | null>;
export declare function replaceNullish<T>(defaultValue: T): PropertyCodec<any, any>;
export declare function percentValue(defaultValue?: number): PropertyCodec<number, number | null>;
