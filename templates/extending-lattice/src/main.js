import '@lattice-elements/lattice/theme/lattice-dark.css';
import './styles.css';

import { LatticeButton, LatticeCard, register } from '@lattice-elements/lattice';
import AppStatusBadge from './AppStatusBadge.js';

register(LatticeButton, LatticeCard, AppStatusBadge);

const badge = document.querySelector('#service-status');
const button = document.querySelector('#cycle-btn');
const readout = document.querySelector('#status-readout');

badge.addEventListener('app-status-change', (event) => {
    readout.textContent = `Current status: ${event.detail.status}`;
});

button.addEventListener('click', () => {
    badge.cycle();
});
