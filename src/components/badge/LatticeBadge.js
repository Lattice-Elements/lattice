import BadgePresenter from './BadgePresenter.js';
import LatticeComponent from '../../core/LatticeComponent.js';

/*
 * @name Badge
 * @tag ltc-badge
 * @description Badges are used to draw attention and display statuses or counts.
 * @accessibility Renders inline text without an implicit live region. When a badge
 * represents a count or status next to an icon or label, pair it with visible context or
 * `<ltc-visually-hidden>` text so screen readers announce its meaning.
 *
 * @default-slot body - The badge's content.
 *
 * @prop {string} text - The badge's text content.
 * @prop {string} [color=primary] - The badge's color.
 * @values color: neutral, primary, success, warning, danger
 * @prop {boolean} [pill=false] - Draws the badge with fully rounded ends.
 * @prop {boolean} [pulse=false] - Pulses the badge to draw attention. The pulse stops
 * when the user prefers reduced motion.
 */
class LatticeBadge extends LatticeComponent.present(BadgePresenter) {
    static defaultTagName = 'ltc-badge';
}

export default LatticeBadge;
