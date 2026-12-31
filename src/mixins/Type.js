import { writeAttribute } from '../core/shared.js';

function keepsRevealedPassword(presenter, value) {
    return presenter.state.passwordRevealed && value === 'password';
}

function writeType(presenter, write) {
    const oldValue = presenter.type;
    presenter.state.passwordRevealed = false;
    write();
    if (oldValue !== presenter.type) presenter.changed('type');
}

const Type = {
    id: 'Type',
    props: ['type'],

    get type() {
        return this.state.passwordRevealed ? 'password' : this.control.type;
    },

    set type(value) {
        if (keepsRevealedPassword(this, value)) return;
        writeType(this, () => { this.control.type = value; });
    },

    attributeChanged(value) {
        if (keepsRevealedPassword(this, value)) return;
        writeType(this, () => writeAttribute(this.control, 'type', value));
    },
};

export default Type;
