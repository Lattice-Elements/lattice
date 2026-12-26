import IconLibrary from './IconLibrary.js';

export default class UrlIconLibrary extends IconLibrary {
    constructor(resolver: (iconName: string) => string);
    resolveIconSVG(iconName: string): Promise<string | null>;
    fetchIconSVG(iconName: string): Promise<string | null>;
}
