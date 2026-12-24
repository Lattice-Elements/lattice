function registerWithDependencies(Component, visited) {
    if (visited.has(Component)) return;
    visited.add(Component);
    for (const Dependency of Component.dependencies)
        registerWithDependencies(Dependency, visited);
    Component.register();
}

export default function register(...components) {
    const visited = new Set();
    for (const Component of components)
        registerWithDependencies(Component, visited);
}
