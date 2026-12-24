const anchorResolvers = [
    {
        matches: anchor => typeof anchor === 'object' && anchor !== null,
        resolve: (presenter, anchor) => anchor,
    },
    {
        matches: anchor => typeof anchor === 'string' && anchor !== '',
        resolve: (presenter, anchor) => presenter.root.getElementById(anchor),
    },
    {
        matches: () => true,
        resolve: presenter => presenter.slottedAnchor,
    },
];

export function resolveAnchor(presenter) {
    const { anchor } = presenter;
    const resolver = anchorResolvers.find(candidate => candidate.matches(anchor));
    return resolver.resolve(presenter, anchor);
}
