import type { LatticeIntrinsicElements } from '@lattice-elements/lattice';

declare module 'react' {
    namespace JSX {
        interface IntrinsicElements extends LatticeIntrinsicElements {}
    }
}
