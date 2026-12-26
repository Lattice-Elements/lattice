import { addAttributeToken, uniqueId } from '../core/shared.js';

const HelpText = {
    id: 'HelpText',

    afterBuild() {
        this.describeWithHelpText();
    },

    get helpText() {
        return this.host.querySelector(':scope > [data-slot="help-text"]');
    },

    get helpTextTarget() {
        return this.control ?? this.host;
    },

    describeWithHelpText() {
        const helpText = this.helpText;
        if (!helpText) return;
        helpText.id ||= uniqueId(
            this.host.ownerDocument,
            `${this.constructor.marker}-help-text`
        );
        addAttributeToken(this.helpTextTarget, 'aria-describedby', helpText.id);
    },
};

export default HelpText;
