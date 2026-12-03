import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

type Cleanup = () => void;

let teardown: Cleanup | null = null;

const prefersReduced = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Split an element's text into word spans so each can rise independently. */
function splitWords(root: HTMLElement) {
  if (root.dataset.split === 'done') return;

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);

  for (const node of nodes) {
    const text = node.textContent ?? '';
    if (!text.trim()) continue;

    const frag = document.createDocumentFragment();
    for (const part of text.split(/(\s+)/)) {
      if (!part) continue;
      if (/^\s+$/.test(part)) {
        frag.append(' ');
        continue;
      }
      const word = document.createElement('span');
      word.className = 'w';
      const inner = document.createElement('span');
      inner.className = 'wi';
      inner.textContent = part;
      word.append(inner);
      frag.append(word);
    }
    node.replaceWith(frag);
  }

  root.dataset.split = 'done';
}

function mount(): Cleanup {
  const cleanups: Cleanup[] = [];
  const all = <T extends Element>(sel: string) =>
    Array.from(document.querySelectorAll<T>(sel));
  const noMotion = prefersReduced();

  const carouselWall = document.querySelector<HTMLElement>('[data-carousel-wall]');
  const carouselVideos = carouselWall
    ? Array.from(
        carouselWall.querySelectorAll<HTMLVideoElement>('[data-carousel-video]'),
      )
    : [];
  const playAllButton =
    carouselWall?.querySelector<HTMLButtonElement>('[data-carousel-play-all]');
  const soundButton =
    carouselWall?.querySelector<HTMLButtonElement>('[data-carousel-sound]');
  const playbackStatus =
    carouselWall?.querySelector<HTMLElement>('[data-carousel-status]');

  if (
    carouselVideos.length &&
    playAllButton &&
    soundButton &&
    playbackStatus
  ) {
    let hasStarted = false;
    let soundOn = false;

    const onPlayAll = async () => {
      if (playAllButton.getAttribute('aria-pressed') === 'true') {
        carouselVideos.forEach((video) => video.pause());
        playAllButton.textContent = 'Resume all';
        playAllButton.setAttribute('aria-pressed', 'false');
        playbackStatus.textContent = 'All previews paused.';
        return;
      }

      if (!hasStarted) {
        carouselVideos.forEach((video) => {
          if (video.readyState > 0) video.currentTime = 0;
          video.muted = true;
          video.volume = 0.18;
        });
        soundOn = false;
        soundButton.textContent = 'Sound off';
        soundButton.setAttribute('aria-pressed', 'false');
      }

      try {
        playbackStatus.textContent = 'Starting all four previews together...';
        await Promise.all(carouselVideos.map((video) => video.play()));
        hasStarted = true;
        playAllButton.textContent = 'Pause all';
        playAllButton.setAttribute('aria-pressed', 'true');
        soundButton.disabled = false;
        playbackStatus.textContent = 'All four previews are playing together.';
      } catch (error) {
        carouselVideos.forEach((video) => video.pause());
        playAllButton.textContent = hasStarted ? 'Resume all' : 'Play all';
        playAllButton.setAttribute('aria-pressed', 'false');
        playbackStatus.textContent =
          'Could not start every preview. Try again or use an individual video control.';
        console.error('Unable to start all carousel previews.', error);
      }
    };

    const onToggleSound = () => {
      soundOn = !soundOn;
      carouselVideos.forEach((video) => {
        video.muted = !soundOn;
        video.volume = 0.18;
      });
      soundButton.textContent = soundOn ? 'Sound on' : 'Sound off';
      soundButton.setAttribute('aria-pressed', String(soundOn));
      playbackStatus.textContent = soundOn
        ? 'Original audio is on at a restrained level.'
        : 'Original audio is off.';
    };

    playAllButton.addEventListener('click', onPlayAll);
    soundButton.addEventListener('click', onToggleSound);
    cleanups.push(() => {
      playAllButton.removeEventListener('click', onPlayAll);
      soundButton.removeEventListener('click', onToggleSound);
    });
  }

  /* Smooth scroll */
  let lenis: Lenis | null = null;
  let lenisTick: ((time: number) => void) | null = null;

  if (!noMotion) {
    lenis = new Lenis({
      duration: 1.1,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
    });
    lenis.on('scroll', ScrollTrigger.update);
    lenisTick = (time: number) => lenis?.raf(time * 1000);
    gsap.ticker.add(lenisTick);
    gsap.ticker.lagSmoothing(0);

    /* Nav retreats while scrolling down, returns on scroll up */
    const nav = document.querySelector<HTMLElement>('.nav');
    let lastScroll = 0;
    const onScroll = ({ scroll }: { scroll: number }) => {
      if (!nav) return;
      const hidden = nav.classList.contains('is-hidden');
      if (scroll > 160 && scroll > lastScroll + 4 && !hidden) {
        nav.classList.add('is-hidden');
      } else if (scroll < lastScroll - 4 && hidden) {
        nav.classList.remove('is-hidden');
      }
      lastScroll = scroll;
    };
    lenis.on('scroll', onScroll);
    cleanups.push(() => {
      nav?.classList.remove('is-hidden');
    });
  }

  const ctx = gsap.context(() => {
    /* Word-by-word text reveal */
    all<HTMLElement>('[data-split]').forEach((el) => {
      splitWords(el);
      const words = el.querySelectorAll('.wi');
      if (!words.length) return;

      const inHero = !!el.closest('.hero');

      gsap.from(words, {
        yPercent: 115,
        duration: noMotion ? 0 : 0.95,
        ease: 'expo.out',
        stagger: noMotion ? 0 : 0.018,
        delay: inHero && !noMotion ? 0.12 : 0,
        scrollTrigger: inHero
          ? undefined
          : { trigger: el, start: 'top 88%', once: true },
      });
    });

    /* Small reveals */
    all<HTMLElement>('[data-reveal]').forEach((el) => {
      if (noMotion) return;
      gsap.from(el, {
        y: 18,
        autoAlpha: 0,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      });
    });

    /* Image parallax inside the duotone frame */
    if (!noMotion) {
      all<HTMLImageElement>('.media img').forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -4, scale: 1.1 },
          {
            yPercent: 4,
            scale: 1.1,
            ease: 'none',
            scrollTrigger: {
              trigger: img.closest('.media'),
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      });
    }

    /* Horizontal drift for the big type */
    if (!noMotion) {
      all<HTMLElement>('[data-marquee]').forEach((track) => {
        gsap.fromTo(
          track,
          { xPercent: 3 },
          {
            xPercent: -26,
            ease: 'none',
            scrollTrigger: {
              trigger: track.closest('section'),
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.8,
            },
          },
        );
      });
    }
  });

  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  const onLoad = () => ScrollTrigger.refresh();
  window.addEventListener('load', onLoad);
  cleanups.push(() => window.removeEventListener('load', onLoad));

  return () => {
    for (const fn of cleanups) fn();
    ctx.revert();
    if (lenisTick) gsap.ticker.remove(lenisTick);
    ScrollTrigger.getAll().forEach((t) => t.kill());
    lenis?.destroy();
  };
}

function init() {
  teardown?.();
  teardown = mount();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
