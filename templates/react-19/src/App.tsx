import { useState } from 'react';
import type { LatticeInput, LatticeSelect } from '@lattice-elements/lattice';

export function App() {
    const [name, setName] = useState('Ada Lovelace');
    const [role, setRole] = useState('editor');
    const [savedOpen, setSavedOpen] = useState(false);

    return (
        <main className="shell">
            <header className="row">
                <h1>Lattice + React 19</h1>
                <ltc-badge color="primary" pill text={role} />
            </header>

            <ltc-card>
                <div data-slot="header">
                    <strong>Native custom elements in React 19</strong>
                </div>

                <form
                    className="stack"
                    onSubmit={(event) => {
                        event.preventDefault();
                        setSavedOpen(true);
                    }}
                >
                    <ltc-input
                        id="react-name"
                        label="Display name"
                        value={name}
                        clearable
                        onInput={(event) => setName((event.currentTarget as LatticeInput).value)}
                    />

                    <ltc-select
                        id="react-role"
                        label="Role"
                        value={role}
                        onChange={(event) => setRole(String((event.currentTarget as LatticeSelect).value))}
                    >
                        <ltc-option value="admin">Admin</ltc-option>
                        <ltc-option value="editor">Editor</ltc-option>
                        <ltc-option value="viewer">Viewer</ltc-option>
                    </ltc-select>

                    <div>
                        <ltc-button
                            id="react-submit"
                            type="submit"
                            color="primary"
                            text={`Save ${name || 'profile'}`}
                        />
                    </div>
                </form>
            </ltc-card>

            <ltc-alert
                id="react-alert"
                color="success"
                closable
                open={savedOpen}
                onltc-hide={() => setSavedOpen(false)}
            >
                Saved {name || 'profile'} as {role}.
            </ltc-alert>
        </main>
    );
}
