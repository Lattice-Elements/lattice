import Typeahead from '../../core/Typeahead.js';

export default class LabelTypeahead extends Typeahead {
    constructor(labelOf) {
        super();
        this.labelOf = labelOf;
    }

    matches(entry, query) {
        return this.labelOf(entry.item).toLowerCase().startsWith(query);
    }
}
