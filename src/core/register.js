export default function register(...components) {
    for (const Component of components) {
        register(...Component.dependencies);
        Component.register();
    }
}
