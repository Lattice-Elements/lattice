export const TRIGGER_EVENTS = {
    mouseover: { trigger: 'hover', handle: tooltip => tooltip.scheduleShow() },
    mouseout: { trigger: 'hover', handle: tooltip => tooltip.scheduleHide() },
    focusin: { trigger: 'focus', handle: tooltip => tooltip.show() },
    focusout: { trigger: 'focus', handle: tooltip => tooltip.hide() },
    click: { trigger: 'click', handle: tooltip => tooltip.toggle() },
};
