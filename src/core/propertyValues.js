const WORD_SEPARATOR = /\s+/;

export const identity = {
    read(value) {
        return value;
    },

    write(value) {
        return value;
    },
};

export const attributePresence = {
    read(value) {
        return value !== null;
    },

    write(value) {
        return Boolean(value) || value === '' ? '' : null;
    },
};

export const booleanValue = {
    read(value) {
        return Boolean(value);
    },

    write(value) {
        return Boolean(value) || value === '';
    },
};

export const enumeratedBoolean = {
    read(value) {
        return value !== 'false';
    },

    write(value) {
        if (value == null) return null;
        return String(value !== false && value !== 'false');
    },
};

export function numberValue(defaultValue = 0){
    return {
        read(value) {
            return Number(value || defaultValue);
        },

        write(value) {
            return Number(value);
        }
    };
}

function isAbsent(value) {
    return value == null || value === '';
}

export function optionalNumber(defaultValue) {
    return {
        read(value) {
            return isAbsent(value) ? defaultValue : Number(value);
        },

        write(value) {
            return isAbsent(value) ? null : Number(value);
        },
    };
}

export function fallback(defaultValue) {
    return {
        read(value) {
            return value ?? defaultValue;
        },

        write(value) {
            return value;
        },
    };
}

export function replaceNullish(defaultValue) {
    return {
        read(value) {
            return value;
        },

        write(value) {
            return value ?? defaultValue;
        },
    };
}

export const wordList = {
    read(value) {
        return value?.split(WORD_SEPARATOR).filter(Boolean) ?? [];
    },

    write(value) {
        return value == null ? null : [].concat(value).join(' ');
    },
};

function toPercent(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return 0;
    return Math.min(100, Math.max(0, number));
}

export function percentValue(defaultValue = 0) {
    return {
        read(value) {
            return value == null ? defaultValue : toPercent(value);
        },

        write(value) {
            return value == null ? null : toPercent(value);
        },
    };
}
