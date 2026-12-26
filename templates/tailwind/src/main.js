import './styles.css';

import {
    LatticeAlert,
    LatticeBadge,
    LatticeButton,
    LatticeCard,
    LatticeInput,
    register,
} from '@lattice-elements/lattice';

register(LatticeAlert, LatticeBadge, LatticeButton, LatticeCard, LatticeInput);

const form = document.querySelector('#invite-form');
const emailInput = document.querySelector('#email-input');
const alert = document.querySelector('#invite-alert');

form.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = emailInput.value.trim() || 'grace@example.com';
    alert.querySelector('[data-slot="body"]')?.replaceChildren(
        `Invitation queued for ${email}.`,
    );
    alert.show();
});
