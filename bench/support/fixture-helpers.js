export function nextEvent(element, type) {
    return new Promise(resolve => { element.addEventListener(type, resolve, { once: true }); });
}

export async function litReady(element) {
    const elements = [element, ...element.querySelectorAll('*')];
    await Promise.all(elements.map(child => child.updateComplete).filter(Boolean));
}

export function litUpdate(property, value) {
    return {
        update: element => { element[property] = value; },
        updateReady: element => element.updateComplete
    };
}
