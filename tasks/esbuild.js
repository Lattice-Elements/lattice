// Shared esbuild configuration for the lattice task scripts.
//
// Component sources import .html/.css/.svg files as text (template,
// styles, icons), so every bundle that touches src/ needs the same
// loader map. Import this instead of copying the object.
export const textAssetLoaders = {
    '.html': 'text',
    '.css': 'text',
    '.svg': 'text',
};
