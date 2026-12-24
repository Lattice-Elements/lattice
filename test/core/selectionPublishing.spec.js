import '../../src/all.js';

describe('selection publishing', () => {
    let container;

    function mount(markup) {
        container = document.createElement('div');
        container.innerHTML = markup;
        document.body.append(container);
    }

    afterEach(() => container.remove());

    function tree(key, attributes = '') {
        return `
            <ltc-tree ${key ? `publish="${key}"` : ''} ${attributes}>
                <ltc-tree-item value="first">First</ltc-tree-item>
                <ltc-tree-item value="second">Second</ltc-tree-item>
            </ltc-tree>`;
    }

    function router(keys) {
        return `
            <ltc-router subscribe="${keys}">
                <ltc-view value="first">First</ltc-view>
                <ltc-view value="second">Second</ltc-view>
            </ltc-router>`;
    }

    function select(treeElement, value) {
        treeElement.querySelector(`ltc-tree-item[value="${value}"]`).click();
    }

    function routerValues() {
        return [...container.querySelectorAll('ltc-router')].map(r => r.value);
    }

    it('delivers a selection to every subscriber of the key', () => {
        mount(`${tree('pages')}<section>${router('pages')}</section>${router('pages')}`);

        select(container.querySelector('ltc-tree'), 'second');

        expect(routerValues()).toEqual(['second', 'second']);
    });

    it('reaches subscribers anywhere in the document', () => {
        mount(router('distant'));
        const other = document.createElement('div');
        other.innerHTML = tree('distant');
        document.body.append(other);

        select(other.firstElementChild, 'second');
        other.remove();

        expect(routerValues()).toEqual(['second']);
    });

    it('routes separate keys independently', () => {
        mount(`${tree('left')}${tree('right')}${router('left')}${router('right')}`);
        const [left, right] = container.querySelectorAll('ltc-tree');

        select(right, 'second');

        expect(routerValues()).toEqual(['first', 'second']);
        select(left, 'second');
        expect(routerValues()).toEqual(['second', 'second']);
    });

    it('lets one subscriber follow several keys', () => {
        mount(`${tree('a')}${tree('b')}${router('a b')}`);
        const [a, b] = container.querySelectorAll('ltc-tree');

        select(b, 'second');
        expect(routerValues()).toEqual(['second']);
        select(a, 'first');
        expect(routerValues()).toEqual(['first']);
    });

    it('ignores components without a publish key', () => {
        mount(`${tree(null)}${router('pages')}`);

        select(container.querySelector('ltc-tree'), 'second');

        expect(routerValues()).toEqual(['first']);
    });

    it('keeps keys inside the nearest ltc-scope', () => {
        const fragment = `<div ltc-scope>${tree('page')}${router('page')}</div>`;
        mount(`${fragment}${fragment}${router('page')}`);
        const [firstTree] = container.querySelectorAll('ltc-tree');

        select(firstTree, 'second');

        expect(routerValues()).toEqual(['second', 'first', 'first']);
    });

    it('gives a router built later the current published selection', () => {
        mount('');
        const publisher = document.createElement('div');
        publisher.setAttribute('publish', 'pages');
        publisher.selection = ['second'];
        container.append(publisher);

        container.insertAdjacentHTML('beforeend', router('pages'));

        expect(routerValues()).toEqual(['second']);
        expect(container.querySelector('ltc-view[value="second"]').active).toBeTrue();
    });
});
