import LatticeComponent from '../../core/LatticeComponent.js';
import SkeletonPresenter from './SkeletonPresenter.js';

/*
 * @name Skeleton
 * @tag ltc-skeleton
 * @description Skeletons show placeholder shapes where content will appear once it
 * finishes loading.
 * @usage Shape a skeleton with ordinary CSS such as `width`, `height`, and
 * `border-radius`, and color it with the `--ltc-skeleton-color` and
 * `--ltc-skeleton-sheen-color` custom properties.
 * @accessibility Skeletons are empty and have no role, so assistive technology skips
 * them. Set `aria-busy="true"` on the region that is loading and remove it when its
 * content arrives.
 *
 * @prop {string} [effect=none] - The animation that shows the content is loading. The
 * animation stops when the user prefers reduced motion.
 * @values effect: none, pulse, sheen
 */
class LatticeSkeleton extends LatticeComponent.present(SkeletonPresenter) {
    static defaultTagName = 'ltc-skeleton';
}

export default LatticeSkeleton;
