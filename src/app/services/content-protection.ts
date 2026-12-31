import {isPlatformBrowser} from '@angular/common';
import {DestroyRef, inject, Injectable, PLATFORM_ID, signal} from '@angular/core';

@Injectable({providedIn: 'root'})
export class ContentProtection {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  readonly shieldActive = signal(false);
  readonly toastMessage = signal<string | null>(null);

  private shieldTimer: ReturnType<typeof setTimeout> | null = null;
  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const onContextMenu = (event: MouseEvent): void => {
      if (this.isEditableTarget(event.target)) {
        return;
      }
      event.preventDefault();
      this.showToast('Right-click saving is disabled to protect our designs.');
    };

    const onDragStart = (event: DragEvent): void => {
      if (event.target instanceof HTMLImageElement) {
        event.preventDefault();
      }
    };

    const onCopyOrCut = (event: ClipboardEvent): void => {
      if (this.isEditableTarget(event.target)) {
        return;
      }
      event.preventDefault();
      this.showToast('Copying designs and page content is disabled.');
    };

    const onKeyDown = (event: KeyboardEvent): void => {
      const key = event.key.toLowerCase();
      const ctrlOrMeta = event.ctrlKey || event.metaKey;

      if (event.key === 'PrintScreen' || key === 'printscreen') {
        event.preventDefault();
        this.clearClipboard();
        this.triggerShield(2500);
        return;
      }

      if (ctrlOrMeta && event.shiftKey && key === 's') {
        event.preventDefault();
        this.clearClipboard();
        this.triggerShield(2500);
        return;
      }

      if (event.metaKey && event.shiftKey && ['3', '4', '5', '6'].includes(key)) {
        event.preventDefault();
        this.clearClipboard();
        this.triggerShield(2500);
        return;
      }

      if (ctrlOrMeta && key === 'p') {
        event.preventDefault();
        this.triggerShield(2500);
        return;
      }

      if (ctrlOrMeta && (key === 's' || key === 'u')) {
        event.preventDefault();
        this.showToast('Saving or viewing source is disabled for design protection.');
        return;
      }

      if (
        event.key === 'F12' ||
        (ctrlOrMeta && event.shiftKey && ['i', 'j', 'c'].includes(key))
      ) {
        event.preventDefault();
        this.showToast('Developer inspection is disabled for design protection.');
      }
    };

    const onKeyUp = (event: KeyboardEvent): void => {
      if (event.key === 'PrintScreen' || event.key.toLowerCase() === 'printscreen') {
        this.clearClipboard();
        this.triggerShield(2500);
      }
    };

    const isTouchDevice = (): boolean =>
      navigator.maxTouchPoints > 0 ||
      (typeof window.matchMedia === 'function' &&
        window.matchMedia('(pointer: coarse)').matches);

    const onVisibilityChange = (): void => {
      if (document.hidden) {
        this.clearShieldTimer();
        this.shieldActive.set(true);
      } else {
        this.clearShieldTimer();
        this.shieldTimer = setTimeout(() => {
          this.shieldActive.set(false);
        }, 250);
      }
    };

    const onWindowBlur = (): void => {
      if (!isTouchDevice()) {
        return;
      }
      setTimeout(() => {
        if (document.activeElement?.tagName !== 'IFRAME') {
          this.clearShieldTimer();
          this.shieldActive.set(true);
        }
      }, 0);
    };

    const onWindowFocus = (): void => {
      if (!document.hidden) {
        this.clearShieldTimer();
        this.shieldTimer = setTimeout(() => {
          this.shieldActive.set(false);
        }, 200);
      }
    };

    const onPageHide = (): void => {
      this.clearShieldTimer();
      this.shieldActive.set(true);
    };

    const onTouchStart = (event: TouchEvent): void => {
      if (event.touches.length >= 3) {
        if (event.cancelable) {
          event.preventDefault();
        }
        this.triggerShield(2800);
      }
    };

    const onBeforePrint = (): void => {
      this.clearShieldTimer();
      this.shieldActive.set(true);
    };

    const onAfterPrint = (): void => {
      this.clearShieldTimer();
      this.shieldActive.set(false);
    };

    document.addEventListener('contextmenu', onContextMenu, true);
    document.addEventListener('dragstart', onDragStart, true);
    document.addEventListener('copy', onCopyOrCut, true);
    document.addEventListener('cut', onCopyOrCut, true);
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('blur', onWindowBlur);
    window.addEventListener('focus', onWindowFocus);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('pageshow', onWindowFocus);
    document.addEventListener('touchstart', onTouchStart, {passive: false, capture: true});
    window.addEventListener('beforeprint', onBeforePrint);
    window.addEventListener('afterprint', onAfterPrint);

    this.destroyRef.onDestroy(() => {
      this.clearShieldTimer();
      this.clearToastTimer();
      document.removeEventListener('contextmenu', onContextMenu, true);
      document.removeEventListener('dragstart', onDragStart, true);
      document.removeEventListener('copy', onCopyOrCut, true);
      document.removeEventListener('cut', onCopyOrCut, true);
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('focus', onWindowFocus);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('pageshow', onWindowFocus);
      document.removeEventListener('touchstart', onTouchStart, true);
      window.removeEventListener('beforeprint', onBeforePrint);
      window.removeEventListener('afterprint', onAfterPrint);
    });
  }

  dismissShield(): void {
    this.clearShieldTimer();
    this.shieldActive.set(false);
  }

  private triggerShield(durationMs: number): void {
    this.clearShieldTimer();
    this.shieldActive.set(true);
    this.shieldTimer = setTimeout(() => {
      if (!document.hidden) {
        this.shieldActive.set(false);
      }
    }, durationMs);
  }

  private showToast(message: string): void {
    this.clearToastTimer();
    this.toastMessage.set(message);
    this.toastTimer = setTimeout(() => {
      this.toastMessage.set(null);
    }, 2400);
  }

  private clearClipboard(): void {
    try {
      if (navigator.clipboard?.writeText) {
        void navigator.clipboard.writeText('').catch(() => undefined);
      }
    } catch {
      // Clipboard API may be unavailable or denied in this browser context.
    }
  }

  private isEditableTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) {
      return false;
    }
    const tag = target.tagName;
    return (
      tag === 'INPUT' ||
      tag === 'TEXTAREA' ||
      tag === 'SELECT' ||
      target.isContentEditable
    );
  }

  private clearShieldTimer(): void {
    if (this.shieldTimer !== null) {
      clearTimeout(this.shieldTimer);
      this.shieldTimer = null;
    }
  }

  private clearToastTimer(): void {
    if (this.toastTimer !== null) {
      clearTimeout(this.toastTimer);
      this.toastTimer = null;
    }
  }
}
