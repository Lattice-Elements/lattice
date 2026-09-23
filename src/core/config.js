const config = {
    stylesheetUrl: null
};

export function setStylesheetUrl(value) {
    config.stylesheetUrl = value?.toString() ?? null;
}

export function getStylesheetUrl() {
    return config.stylesheetUrl;
}
