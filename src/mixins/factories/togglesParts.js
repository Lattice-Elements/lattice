export default function togglesParts(mixin, Parts, isPresent, watchKeys = mixin.props) {
    function toggle() {
        const present = isPresent.call(this);
        for (const Part of Parts) this.togglePart(Part.key, present);
    }

    mixin.parts = { ...mixin.parts };
    for (const Part of Parts) mixin.parts[Part.key] = Part;
    mixin.init = function() {
        this.watch(watchKeys, () => toggle.call(this));
    };
    mixin.afterBuild = toggle;
    return mixin;
}
