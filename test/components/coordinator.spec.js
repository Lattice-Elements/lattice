import '../../src/all.js';

describe('ltc-coordinator selection', () => {
    let coordinator;

    beforeEach(() => {
        coordinator = document.createElement('ltc-coordinator');
        coordinator.setAttribute('type', 'selection');
        coordinator.innerHTML = `
            <ltc-tree publish="selection">
                <ltc-tree-item value="first">First</ltc-tree-item>
                <ltc-tree-item value="second">Second</ltc-tree-item>
            </ltc-tree>
            <ltc-router subscribe="selection" value="first">
                <ltc-view value="first">First view</ltc-view>
                <ltc-view value="second">Second view</ltc-view>
            </ltc-router>
            <ltc-router subscribe="selection" value="first">
                <ltc-view value="first">Other first view</ltc-view>
                <ltc-view value="second">Other second view</ltc-view>
            </ltc-router>`;
        document.body.append(coordinator);
    });

    afterEach(() => coordinator.remove());

    function item(value) {
        return coordinator.querySelector(`ltc-tree-item[value="${value}"]`);
    }

    function routers() {
        return [...coordinator.querySelectorAll('ltc-router')];
    }

    it('routes every subscriber to the published selection', () => {
        item('second').click();

        expect(routers().map(router => router.value)).toEqual(['second', 'second']);
    });

    it('keeps the selection event inside the coordinator', () => {
        const escaped = jasmine.createSpy('escaped');
        document.body.addEventListener('ltc-selection-change', escaped);

        item('second').click();

        document.body.removeEventListener('ltc-selection-change', escaped);
        expect(escaped).not.toHaveBeenCalled();
    });

    it('ignores selection changes from components that do not publish', () => {
        coordinator.querySelector('ltc-tree').removeAttribute('publish');

        item('second').click();

        expect(routers().map(router => router.value)).toEqual(['first', 'first']);
    });
});
