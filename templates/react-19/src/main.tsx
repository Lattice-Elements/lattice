import '@lattice-elements/lattice/theme/lattice-dark.css';
import './styles.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import {
    LatticeAlert,
    LatticeBadge,
    LatticeButton,
    LatticeCard,
    LatticeInput,
    LatticeOption,
    LatticeSelect,
    register,
} from '@lattice-elements/lattice';
import { App } from './App';

register(
    LatticeAlert,
    LatticeBadge,
    LatticeButton,
    LatticeCard,
    LatticeInput,
    LatticeOption,
    LatticeSelect,
);

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
