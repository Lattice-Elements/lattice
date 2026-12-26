import '@lattice-elements/lattice/theme/lattice-dark.css';
import '@lattice-elements/lattice/theme/lattice-light.css';
import './styles.css';

import {
    LatticeAlert,
    LatticeBadge,
    LatticeButton,
    LatticeCard,
    LatticeDialog,
    LatticeIcon,
    LatticeInput,
    LatticeOption,
    LatticeSelect,
    UrlIconLibrary,
    register,
    registerIconLibrary,
} from '@lattice-elements/lattice';

registerIconLibrary('default', new UrlIconLibrary(name => `/icons/${name}.svg`));

register(
    LatticeAlert,
    LatticeBadge,
    LatticeButton,
    LatticeCard,
    LatticeDialog,
    LatticeIcon,
    LatticeInput,
    LatticeOption,
    LatticeSelect,
);

const root = document.documentElement;
const themeToggle = document.querySelector<LatticeButton>('#theme-toggle')!;
const themeIcon = themeToggle.querySelector<LatticeIcon>('ltc-icon')!;
const form = document.querySelector<HTMLFormElement>('#profile-form')!;
const nameInput = document.querySelector<LatticeInput>('#name-input')!;
const roleSelect = document.querySelector<LatticeSelect>('#role-select')!;
const roleBadge = document.querySelector<LatticeBadge>('#role-badge')!;
const statusAlert = document.querySelector<LatticeAlert>('#status-alert')!;
const openDialogButton = document.querySelector<LatticeButton>('#open-dialog')!;
const previewDialog = document.querySelector<LatticeDialog>('#preview-dialog')!;
const previewJson = document.querySelector<HTMLPreElement>('#preview-json')!;

const ROLE_LABELS: Record<string, string> = {
    admin: 'Admin',
    editor: 'Editor',
    viewer: 'Viewer',
};

function currentProfile() {
    return {
        name: nameInput.value || 'Ada Lovelace',
        role: String(roleSelect.value || 'editor'),
    };
}

themeToggle.addEventListener('click', () => {
    const isDark = root.classList.toggle('ltc-theme-dark');
    root.classList.toggle('ltc-theme-light', !isDark);
    themeToggle.text = isDark ? 'Light mode' : 'Dark mode';
    themeIcon.name = isDark ? 'sun' : 'moon';
});

roleSelect.addEventListener('change', () => {
    const role = String(roleSelect.value || 'editor');
    roleBadge.text = ROLE_LABELS[role] ?? role;
});

form.addEventListener('submit', (event) => {
    event.preventDefault();
    const profile = currentProfile();
    statusAlert.querySelector('[data-slot="body"]')?.replaceChildren(
        `Saved ${profile.name} (${ROLE_LABELS[profile.role] ?? profile.role}).`,
    );
    statusAlert.show();
});

openDialogButton.addEventListener('click', () => {
    previewJson.textContent = JSON.stringify(currentProfile(), null, 2);
    previewDialog.show();
});
