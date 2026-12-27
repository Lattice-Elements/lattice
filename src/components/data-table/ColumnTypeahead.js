import Typeahead from '../../core/Typeahead.js';

export default class ColumnTypeahead extends Typeahead {
    constructor(textAt) {
        super();
        this.textAt = textAt;
    }

    matches(position, query) {
        return this.textAt(position).toLowerCase().startsWith(query);
    }
}
