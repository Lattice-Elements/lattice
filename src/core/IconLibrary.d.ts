export type IconSVG = string | null | undefined;

export default abstract class IconLibrary {
    abstract resolveIconSVG(iconName: string): IconSVG | Promise<IconSVG>;
}
