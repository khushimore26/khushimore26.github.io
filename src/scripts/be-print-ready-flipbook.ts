import { PageFlip, type PageFlipEvent } from 'page-flip';
import { loadFlipbookImages } from './flipbook-images';
import { readerCopy } from './reader-copy';

const pageImages = Array.from(
  { length: 66 },
  (_, index) =>
    `/images/be-print-ready/book-page-${String(index + 1).padStart(2, '0')}.webp`,
);

const t = readerCopy({
  hintEn: 'Use the arrows, swipe, or page slider to turn the book.',
  unavailableEn: 'You can still read the document or open the PDF.',
  loadFailedEn: 'The page-turning book could not be loaded.',
});

function mountReader(root: HTMLElement) {
  const bookElement = root.querySelector<HTMLElement>('[data-reader-book]');
  const status = root.querySelector<HTMLElement>('[data-reader-status]');
  const previous = root.querySelector<HTMLButtonElement>(
    '[data-reader-previous]',
  );
  const next = root.querySelector<HTMLButtonElement>('[data-reader-next]');
  const pageCount = root.querySelector<HTMLElement>(
    '[data-reader-page-count]',
  );
  const progress = root.querySelector<HTMLInputElement>(
    '[data-reader-progress]',
  );
  const fullscreen = root.querySelector<HTMLButtonElement>(
    '[data-reader-fullscreen]',
  );

  if (
    !bookElement ||
    !status ||
    !previous ||
    !next ||
    !pageCount ||
    !progress ||
    !fullscreen
  ) {
    throw new Error('The Be Print Ready book is missing required controls.');
  }

  let canvas: HTMLCanvasElement | null = null;
  const resizeCanvas = () => {
    if (!canvas) {
      throw new Error('The Be Print Ready book canvas could not be created.');
    }

    const bounds = canvas.getBoundingClientRect();
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(bounds.width * scale);
    const height = Math.round(bounds.height * scale);

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('The Be Print Ready book canvas context is unavailable.');
    }
    context.setTransform(scale, 0, 0, scale, 0, 0);
  };

  const pageFlip = new PageFlip(bookElement, {
    width: 643,
    height: 890,
    size: 'stretch',
    minWidth: 250,
    maxWidth: 1100,
    minHeight: 346,
    maxHeight: 1550,
    showCover: true,
    usePortrait: true,
    flippingTime: window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 250
      : 800,
    maxShadowOpacity: 0.35,
    autoSize: false,
    mobileScrollSupport: true,
  });

  const updateControls = (index: number) => {
    const lastPage = pageFlip.getPageCount() - 1;
    pageCount.textContent = t.page(index + 1, lastPage + 1);
    progress.value = String(index);
    previous.disabled = index <= 0;
    next.disabled = index >= lastPage;
  };

  pageFlip.on('flip', (event: PageFlipEvent) => {
    updateControls(Number(event.data));
  });

  pageFlip.on('init', () => {
    resizeCanvas();
    updateControls(pageFlip.getCurrentPageIndex());
    progress.disabled = false;
    status.textContent = t.hint;
  });

  loadFlipbookImages(pageFlip, pageImages, progress);
  canvas = bookElement.querySelector<HTMLCanvasElement>('canvas');
  if (!canvas) {
    throw new Error('The Be Print Ready book canvas could not be created.');
  }

  window.addEventListener(
    'resize',
    () => window.requestAnimationFrame(resizeCanvas),
    { passive: true },
  );
  previous.addEventListener('click', () => pageFlip.flipPrev('top'));
  next.addEventListener('click', () => pageFlip.flipNext('top'));
  progress.addEventListener('change', () => {
    pageFlip.flip(Number(progress.value), 'top');
  });

  root.addEventListener('keydown', (event: KeyboardEvent) => {
    if (
      event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLButtonElement
    ) {
      return;
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      pageFlip.flipPrev('top');
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      pageFlip.flipNext('top');
    }
  });

  const updateFullscreenLabel = () => {
    const isFullscreen = document.fullscreenElement === root;
    fullscreen.textContent = isFullscreen ? t.exitFullscreen : t.fullscreen;
    fullscreen.setAttribute(
      'aria-label',
      isFullscreen ? t.exitFullscreen : t.enterFullscreen,
    );
    fullscreen.title = isFullscreen ? t.exitFullscreen : t.enterFullscreen;
  };

  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement === root) {
        await document.exitFullscreen();
      } else {
        await root.requestFullscreen();
      }
    } catch (error) {
      console.error(
        'Unable to change the Be Print Ready book full-screen mode.',
        error,
      );
      status.textContent = t.fullscreenUnavailable;
    }
  });

  document.addEventListener('fullscreenchange', updateFullscreenLabel);
}

function mountReaderSafely(root: HTMLElement) {
  try {
    mountReader(root);
  } catch (error) {
    console.error('Unable to load the Be Print Ready page-turning book.', error);
    const status = root.querySelector<HTMLElement>('[data-reader-status]');
    if (status) {
      status.textContent = t.loadFailed;
    }
  }
}

document
  .querySelectorAll<HTMLElement>('[data-be-print-ready-reader]')
  .forEach((root) => {
    if (!('IntersectionObserver' in window)) {
      mountReaderSafely(root);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          mountReaderSafely(root);
        }
      },
      { rootMargin: '120px' },
    );

    observer.observe(root);
  });
