declare module 'page-flip' {
  export interface PageFlipOptions {
    width: number;
    height: number;
    size?: 'fixed' | 'stretch';
    minWidth?: number;
    maxWidth?: number;
    minHeight?: number;
    maxHeight?: number;
    showCover?: boolean;
    usePortrait?: boolean;
    flippingTime?: number;
    maxShadowOpacity?: number;
    autoSize?: boolean;
    mobileScrollSupport?: boolean;
  }

  export interface PageFlipEvent {
    data: number | string;
  }

  export class PageFlip {
    constructor(element: HTMLElement, options: Partial<PageFlipOptions>);
    on(event: string, callback: (event: PageFlipEvent) => void): void;
    loadFromImages(images: string[]): void;
    getPageCount(): number;
    getCurrentPageIndex(): number;
    flipNext(corner?: 'top' | 'bottom'): void;
    flipPrev(corner?: 'top' | 'bottom'): void;
    flip(pageNumber: number, corner?: 'top' | 'bottom'): void;
  }
}
