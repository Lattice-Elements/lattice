export function transferValue(provisional, authored) {
    if (!authored.defaultValue && provisional.defaultValue)
        authored.defaultValue = provisional.defaultValue;
    if (provisional.value === provisional.defaultValue) return;
    authored.value = provisional.value;
}

export function transferChecked(provisional, authored) {
    if (provisional.checked !== provisional.defaultChecked)
        authored.checked = provisional.checked;
    if (provisional.indeterminate) authored.indeterminate = true;
}
