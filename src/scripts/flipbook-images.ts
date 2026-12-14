import type { PageFlip } from 'page-flip';

type DeferredImage = {
  image: HTMLImageElement;
  source: string;
  active: boolean;
};

const EMPTY_PIXEL =
  'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=';

export function loadFlipbookImages(
  pageFlip: PageFlip,
  sources: string[],
  progress: HTMLInputElement,
) {
  const setNativeSource = Object.getOwnPropertyDescriptor(
    HTMLImageElement.prototype,
    'src',
  )?.set;
  if (!setNativeSource) {
    throw new Error('The browser image source setter is unavailable.');
  }

  const deferredImages: DeferredImage[] = [];
  const NativeImage = window.Image;
  const DeferredImageConstructor = new Proxy(NativeImage, {
    construct(target, args) {
      const image = Reflect.construct(target, args) as HTMLImageElement;
      const deferredPage: DeferredImage = { image, source: '', active: false };
      Object.defineProperty(image, 'src', {
        configurable: true,
        get: () => deferredPage.source,
        set: (value: string) => {
          deferredPage.source = value;
        },
      });
      deferredImages.push(deferredPage);
      return image;
    },
  });

  try {
    window.Image = DeferredImageConstructor;
    pageFlip.loadFromImages(sources);
  } finally {
    window.Image = NativeImage;
  }

  const activateNearbyPages = (center: number) => {
    const first = Math.max(0, center - 2);
    const last = Math.min(sources.length - 1, center + 3);

    deferredImages.forEach((page, index) => {
      const isNearby = index >= first && index <= last;
      if (isNearby === page.active) {
        if (isNearby) page.image.fetchPriority = index === center ? 'high' : 'low';
        return;
      }

      page.active = isNearby;
      if (isNearby) {
        page.image.decoding = 'async';
        page.image.fetchPriority = index === center ? 'high' : 'low';
        setNativeSource.call(page.image, page.source);
      } else {
        setNativeSource.call(page.image, EMPTY_PIXEL);
      }
    });
  };

  pageFlip.on('init', () => {
    activateNearbyPages(pageFlip.getCurrentPageIndex());
  });
  pageFlip.on('flip', (event) => {
    activateNearbyPages(Number(event.data));
  });
  progress.addEventListener('change', () => {
    activateNearbyPages(Number(progress.value));
  });
}
