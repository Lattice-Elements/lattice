export default class IconLibrary {
    /**
     * @abstract
     * @param {string} iconName
     */
    resolveIconSVG(iconName) {
        throw new Error('Not implemented');
    }
}
