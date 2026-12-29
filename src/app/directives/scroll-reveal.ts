import {isPlatformBrowser} from '@angular/common';
import {
  AfterViewInit,
  Directive,
  ElementRef,
  inject,
  input,
  OnDestroy,
  PLATFORM_ID,
} from '@angular/core';

@Directive({
  selector: '[appScrollReveal]',
})
export class ScrollReveal implements AfterViewInit, OnDestroy {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly platformId = inject(PLATFORM_ID);
  private observer: IntersectionObserver | null = null;

  readonly revealDelay = input<number>(0);

  ngAfterViewInit(): void {
    const node = this.el.nativeElement;
    if (!isPlatformBrowser(this.platformId)) {
      node.classList.add('is-visible');
      return;
    }

    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      node.classList.add('is-visible');
      return;
    }

    const delay = this.revealDelay();
    if (delay > 0) {
      node.style.transitionDelay = `${delay}ms`;
    }

    node.classList.add('reveal-on-scroll');

    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            node.classList.add('is-visible');
            this.observer?.unobserve(node);
            this.observer?.disconnect();
            this.observer = null;
            break;
          }
        }
      },
      {threshold: 0.08, rootMargin: '0px 0px -32px 0px'},
    );

    this.observer.observe(node);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.observer = null;
  }
}
