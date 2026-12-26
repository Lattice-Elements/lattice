import type LatticeComponent from './LatticeComponent.js';

export default function register(...components: (typeof LatticeComponent)[]): void;
