/**
 * Native Pinned-Scroll Controller
 * Translates page scroll through the 3D hero viewport into cutting progress (0.0 -> 1.0).
 * Once cutting is complete (1.0), scrolling naturally continues down into the rest of the website content.
 */
export class CutController {
  constructor(options = {}) {
    this.targetProgress = 0;
    this.currentProgress = 0;
    this.heroContainer = options.heroContainer || null;
    this.onProgressChange = options.onProgressChange || (() => {});

    this.initScrollListener();
  }

  setHeroContainer(el) {
    this.heroContainer = el;
    this.handleScroll();
  }

  initScrollListener() {
    this.handleScroll = () => {
      if (!this.heroContainer) return;
      const rect = this.heroContainer.getBoundingClientRect();
      const scrollDist = this.heroContainer.offsetHeight - window.innerHeight;
      if (scrollDist <= 0) {
        this.targetProgress = 1.0;
        return;
      }
      const scrolled = -rect.top;
      const rawProgress = scrolled / scrollDist;
      this.targetProgress = Math.min(1.0, Math.max(0.0, rawProgress));
    };

    window.addEventListener('scroll', this.handleScroll, { passive: true });
    window.addEventListener('resize', this.handleScroll, { passive: true });
  }

  update(delta = 0.016) {
    const diff = this.targetProgress - this.currentProgress;
    this.currentProgress += diff * 0.22;

    if (Math.abs(diff) < 0.0001) {
      this.currentProgress = this.targetProgress;
    }

    this.onProgressChange(this.currentProgress);
    return this.currentProgress;
  }
}
