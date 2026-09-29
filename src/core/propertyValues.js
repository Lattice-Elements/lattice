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

export function numberValue(defaultValue = Infinity){
    return {
        read(value) {
            return Number(value || defaultValue);
        },

        write(value) {
            return Number(value);
        }
    }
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
