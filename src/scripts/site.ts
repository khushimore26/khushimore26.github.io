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

  const preventMediaContextMenu = (event: MouseEvent) => {
    if (
      event.target instanceof Element &&
      event.target.closest('img, canvas')
    ) {
      event.preventDefault();
    }
  };
  const preventMediaDrag = (event: DragEvent) => {
    if (
      event.target instanceof Element &&
      event.target.closest('img, canvas')
    ) {
      event.preventDefault();
    }
  };
  document.addEventListener('contextmenu', preventMediaContextMenu, true);
  document.addEventListener('dragstart', preventMediaDrag, true);
  cleanups.push(() => {
    document.removeEventListener('contextmenu', preventMediaContextMenu, true);
    document.removeEventListener('dragstart', preventMediaDrag, true);
  });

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

  const posterObserver =
    'IntersectionObserver' in window
      ? new IntersectionObserver(
          (entries, observer) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              const video = entry.target;
              if (!(video instanceof HTMLVideoElement)) return;
              const poster = video.dataset.videoPoster;
              if (poster) video.poster = poster;
              observer.unobserve(video);
            });
          },
          { rootMargin: '320px' },
        )
      : null;

  if (carouselVideos.length) {
    carouselVideos.forEach((video) => {
      const poster = video.dataset.videoPoster;
      if (!poster) return;
      if (posterObserver) posterObserver.observe(video);
      else video.poster = poster;
    });
    cleanups.push(() => posterObserver?.disconnect());
  }

  if (
    carouselVideos.length &&
    playAllButton &&
    soundButton &&
    playbackStatus
  ) {
    const hi = document.documentElement.lang === 'hi';
    const t = {
      pauseAll: hi ? 'सभी रोकें' : 'Pause all',
      resumeAll: hi ? 'सभी फिर चलाएँ' : 'Resume all',
      playAll: hi ? 'सभी चलाएँ' : 'Play all',
      soundOn: hi ? 'ध्वनि चालू' : 'Sound on',
      soundOff: hi ? 'ध्वनि बंद' : 'Sound off',
      playingWithSound: hi
        ? 'चारों प्रीव्यू साथ चल रहे हैं; आवाज़ एक ही ट्रैक से आ रही है।'
        : 'All four previews are playing together; one audio track is on.',
      playingMuted: hi
        ? 'चारों प्रीव्यू साथ चल रहे हैं। ध्वनि बंद है।'
        : 'All four previews are playing together. Sound is off.',
      paused: hi ? 'सभी प्रीव्यू रुके हुए हैं।' : 'All previews paused.',
      loadingFrames: hi
        ? 'एक साथ चलाने के लिए शुरुआती फ़्रेम लोड हो रहे हैं...'
        : 'Loading the first frames for synchronized playback...',
      loadingCount: (n: number, total: number) =>
        hi ? `वीडियो लोड हो रहे हैं — ${n}/${total}...` : `Loading ${n}/${total}...`,
      readyCount: (n: number, total: number) =>
        hi
          ? `${total} में से ${n} वीडियो तैयार हैं; बाक़ी के बफ़र होने का इंतज़ार है।`
          : `${n} of ${total} videos ready; waiting for the rest to buffer.`,
      waitingResume: hi
        ? 'दोबारा शुरू करने से पहले चारों वीडियो तैयार होने का इंतज़ार...'
        : 'Waiting until all four videos are ready to resume...',
      prepareFailed: hi
        ? 'सभी वीडियो तैयार नहीं हो सके। कनेक्शन जाँचिए और “सभी चलाएँ” दोबारा दबाइए।'
        : 'Could not prepare every video. Check the connection and try Play all again.',
      buffering: hi
        ? 'एक वीडियो बफ़र हो रहा है। चारों रुक गए हैं और दोबारा शुरू होने से पहले फिर एक साथ जोड़े जाएँगे।'
        : 'A video is buffering. All four are paused and will realign before resuming.',
      resumeFailed: hi
        ? 'एक वीडियो साथ शुरू नहीं हो सका। दोबारा कोशिश करने के लिए “सभी फिर चलाएँ” दबाइए।'
        : 'A video could not resume in sync. Use Resume all to try again.',
      soundtrackOn: hi
        ? 'मूल साउंडट्रैक एक ही बार, संयमित आवाज़ पर चालू है।'
        : 'Original soundtrack on once, at a restrained level.',
      soundtrackOff: hi ? 'मूल साउंडट्रैक बंद है।' : 'Original soundtrack off.',
    };
    let hasStarted = false;
    let playbackRequested = false;
    let recovering = false;
    let soundOn = false;
    const audioTrack =
      carouselWall.querySelector<HTMLVideoElement>('[data-carousel-audio]') ??
      carouselVideos[0];

    const waitForVideoReady = (video: HTMLVideoElement) => {
      const requiredState = HTMLMediaElement.HAVE_FUTURE_DATA;
      if (video.readyState >= requiredState) return Promise.resolve();

      return new Promise<void>((resolve, reject) => {
        const readyEvent = 'canplay';
        const cleanup = () => {
          video.removeEventListener(readyEvent, onReady);
          video.removeEventListener('error', onError);
        };
        const onReady = () => {
          cleanup();
          resolve();
        };
        const onError = () => {
          cleanup();
          reject(video.error ?? new Error('Video failed to load.'));
        };

        video.addEventListener(readyEvent, onReady, { once: true });
        video.addEventListener('error', onError, { once: true });
        video.preload = 'auto';
        video.load();
      });
    };

    const startTogether = async () => {
      await Promise.all(carouselVideos.map((video) => video.play()));
      if (!playbackRequested) {
        carouselVideos.forEach((video) => video.pause());
        return;
      }

      hasStarted = true;
      playAllButton.disabled = false;
      playAllButton.textContent = t.pauseAll;
      playAllButton.setAttribute('aria-pressed', 'true');
      soundButton.disabled = false;
      playbackStatus.textContent = soundOn
        ? t.playingWithSound
        : t.playingMuted;
    };

    const onPlayAll = async () => {
      if (playbackRequested) {
        playbackRequested = false;
        carouselVideos.forEach((video) => video.pause());
        playAllButton.disabled = false;
        playAllButton.textContent = hasStarted ? t.resumeAll : t.playAll;
        playAllButton.setAttribute('aria-pressed', 'false');
        playbackStatus.textContent = t.paused;
        return;
      }

      playbackRequested = true;
      playAllButton.disabled = true;

      try {
        if (!hasStarted) {
          soundOn = false;
          soundButton.textContent = t.soundOff;
          soundButton.setAttribute('aria-pressed', 'false');
          carouselVideos.forEach((video) => {
            video.controls = false;
            video.muted = true;
            video.volume = video === audioTrack ? 0.18 : 0;
          });
          playbackStatus.textContent =
            t.loadingFrames;

          let readyCount = 0;
          await Promise.all(
            carouselVideos.map(async (video) => {
              await waitForVideoReady(video);
              readyCount += 1;
              playAllButton.textContent = t.loadingCount(readyCount, carouselVideos.length);
              playbackStatus.textContent = t.readyCount(readyCount, carouselVideos.length);
            }),
          );
          if (!playbackRequested) return;
          carouselVideos.forEach((video) => {
            video.currentTime = 0;
          });
        } else {
          playbackStatus.textContent =
            t.waitingResume;
          recovering = true;
          await Promise.all(
            carouselVideos.map((video) => waitForVideoReady(video)),
          );
          recovering = false;
          if (!playbackRequested) return;
        }

        await startTogether();
      } catch (error) {
        playbackRequested = false;
        recovering = false;
        carouselVideos.forEach((video) => {
          video.pause();
          video.controls = true;
        });
        playAllButton.disabled = false;
        playAllButton.textContent = hasStarted ? t.resumeAll : t.playAll;
        playAllButton.setAttribute('aria-pressed', 'false');
        playbackStatus.textContent =
          t.prepareFailed;
        console.error('Unable to prepare synchronized carousel playback.', error);
      }
    };

    const onBuffering = () => {
      if (!hasStarted || !playbackRequested || recovering) return;

      recovering = true;
      const commonTime = Math.min(
        ...carouselVideos.map((video) => video.currentTime),
      );
      carouselVideos.forEach((video) => {
        video.pause();
        if (video.readyState > 0) video.currentTime = commonTime;
      });
      playbackStatus.textContent =
        t.buffering;

      void Promise.all(
        carouselVideos.map((video) => waitForVideoReady(video)),
      )
        .then(async () => {
          if (!playbackRequested) return;
          const resumeTime = Math.min(
            ...carouselVideos.map((video) => video.currentTime),
          );
          carouselVideos.forEach((video) => {
            if (Math.abs(video.currentTime - resumeTime) > 0.04) {
              video.currentTime = resumeTime;
            }
          });
          await startTogether();
        })
        .catch((error: unknown) => {
          playbackRequested = false;
          carouselVideos.forEach((video) => {
            video.pause();
            video.controls = true;
          });
          playAllButton.disabled = false;
          playAllButton.textContent = t.resumeAll;
          playAllButton.setAttribute('aria-pressed', 'false');
          playbackStatus.textContent =
            t.resumeFailed;
          console.error('Unable to resynchronize carousel playback.', error);
        })
        .finally(() => {
          recovering = false;
        });
    };

    const onToggleSound = () => {
      soundOn = !soundOn;
      carouselVideos.forEach((video) => {
        video.muted = !soundOn || video !== audioTrack;
        video.volume = video === audioTrack ? 0.18 : 0;
      });
      soundButton.textContent = soundOn ? t.soundOn : t.soundOff;
      soundButton.setAttribute('aria-pressed', String(soundOn));
      playbackStatus.textContent = soundOn
        ? t.soundtrackOn
        : t.soundtrackOff;
    };

    carouselVideos.forEach((video) => {
      video.addEventListener('waiting', onBuffering);
      video.addEventListener('stalled', onBuffering);
    });
    playAllButton.addEventListener('click', onPlayAll);
    soundButton.addEventListener('click', onToggleSound);
    cleanups.push(() => {
      carouselVideos.forEach((video) => {
        video.removeEventListener('waiting', onBuffering);
        video.removeEventListener('stalled', onBuffering);
      });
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

  const posterDialog =
    document.querySelector<HTMLDialogElement>('[data-poster-lightbox]');
  const posterDialogImage = posterDialog?.querySelector<HTMLImageElement>(
    '[data-poster-lightbox-image]',
  );
  const posterDialogClose = posterDialog?.querySelector<HTMLButtonElement>(
    '[data-poster-close]',
  );

  if (posterDialog && posterDialogImage && posterDialogClose) {
    const posterOpeners = all<HTMLButtonElement>('[data-poster-open]');
    const onPosterOpen = (event: Event) => {
      const button = event.currentTarget;
      if (!(button instanceof HTMLButtonElement)) return;
      const image = button.querySelector('img');
      if (!image) return;

      posterDialogImage.src = image.currentSrc || image.src;
      posterDialogImage.alt = image.alt;
      posterDialog.showModal();
      lenis?.stop();
    };
    const onPosterClose = () => posterDialog.close();
    const onPosterBackdrop = (event: MouseEvent) => {
      if (event.target === posterDialog) posterDialog.close();
    };
    const onPosterCancel = (event: Event) => {
      event.preventDefault();
      posterDialog.close();
    };
    const onPosterKeydown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !posterDialog.open) return;
      event.preventDefault();
      posterDialog.close();
    };
    const onPosterDialogClose = () => {
      posterDialogImage.removeAttribute('src');
      posterDialogImage.alt = '';
      lenis?.start();
    };

    posterOpeners.forEach((button) =>
      button.addEventListener('click', onPosterOpen),
    );
    posterDialogClose.addEventListener('click', onPosterClose);
    posterDialog.addEventListener('click', onPosterBackdrop);
    posterDialog.addEventListener('cancel', onPosterCancel);
    posterDialog.addEventListener('close', onPosterDialogClose);
    document.addEventListener('keydown', onPosterKeydown);

    cleanups.push(() => {
      posterOpeners.forEach((button) =>
        button.removeEventListener('click', onPosterOpen),
      );
      posterDialogClose.removeEventListener('click', onPosterClose);
      posterDialog.removeEventListener('click', onPosterBackdrop);
      posterDialog.removeEventListener('cancel', onPosterCancel);
      posterDialog.removeEventListener('close', onPosterDialogClose);
      document.removeEventListener('keydown', onPosterKeydown);
      if (posterDialog.open) posterDialog.close();
    });
  }

  /* Scroll cue — appears after a beat, then leaves on the first move */
  const cue = document.querySelector<HTMLElement>('[data-scroll-cue]');
  if (cue) {
    const cueTimer = window.setTimeout(
      () => cue.classList.add('is-visible'),
      noMotion ? 0 : 3000,
    );

    const hideCue = () => {
      window.clearTimeout(cueTimer);
      cue.classList.remove('is-visible');
    };

    const onCueScroll = ({ scroll }: { scroll: number }) => {
      if (scroll > 40) hideCue();
    };

    const onWindowScroll = () => {
      if (window.scrollY > 40) hideCue();
    };

    const onCueClick = (event: MouseEvent) => {
      const href = cue.getAttribute('href');
      if (!href?.startsWith('#')) return;
      const target = document.querySelector<HTMLElement>(href);
      if (!target) return;
      event.preventDefault();
      hideCue();
      if (lenis) {
        lenis.scrollTo(target, { offset: -8 });
      } else {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    };

    if (lenis) lenis.on('scroll', onCueScroll);
    else window.addEventListener('scroll', onWindowScroll, { passive: true });
    cue.addEventListener('click', onCueClick);

    cleanups.push(() => {
      window.clearTimeout(cueTimer);
      cue.classList.remove('is-visible');
      cue.removeEventListener('click', onCueClick);
      if (!lenis) window.removeEventListener('scroll', onWindowScroll);
    });
  }

  /* Mobile hand-off — the hero holds long enough to be read, then About takes over */
  const aboutSection = document.querySelector<HTMLElement>('#about');
  const phone = window.matchMedia('(max-width: 620px)');
  const handoffKey = 'practice-handoff';
  let handoffSeen = false;
  try {
    handoffSeen = sessionStorage.getItem(handoffKey) === '1';
  } catch {}

  if (aboutSection && phone.matches && !noMotion && !handoffSeen) {
    const READ_MS = 5200;
    const introOn =
      !!document.querySelector('.intro') &&
      !document.documentElement.classList.contains('intro-skip');
    const cancelEvents = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
    let timer = 0;
    let retry = 0;
    let cancelled = false;

    const stop = () => {
      if (cancelled) return;
      cancelled = true;
      window.clearTimeout(timer);
      window.clearTimeout(retry);
      for (const name of cancelEvents) window.removeEventListener(name, stop);
      window.removeEventListener('scroll', onHandoffScroll);
    };

    const onHandoffScroll = () => {
      if (window.scrollY > 8) stop();
    };

    const handOff = () => {
      if (cancelled) return;
      if (document.documentElement.classList.contains('intro-run')) {
        retry = window.setTimeout(handOff, 400);
        return;
      }
      if (window.scrollY > 8 || document.visibilityState !== 'visible') {
        stop();
        return;
      }
      try {
        sessionStorage.setItem(handoffKey, '1');
      } catch {}
      stop();
      if (lenis) {
        lenis.scrollTo(aboutSection, {
          offset: 8,
          duration: 1.2,
          easing: (t: number) => 1 - Math.pow(1 - t, 3),
        });
      } else {
        aboutSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    for (const name of cancelEvents) {
      window.addEventListener(name, stop, { passive: true });
    }
    window.addEventListener('scroll', onHandoffScroll, { passive: true });
    timer = window.setTimeout(handOff, READ_MS + (introOn ? 2400 : 0));

    cleanups.push(stop);
  }

  /* Intro — the mark holds on blue, then travels into the header as the page arrives */
  const intro = document.querySelector<HTMLElement>('.intro');
  const introSkipped = document.documentElement.classList.contains('intro-skip');
  if (intro && !noMotion && !introSkipped) {
    const root = document.documentElement;
    const brand = document.querySelector<HTMLElement>('.brand');
    const script = root.dataset.script === 'latin' ? 'latin' : 'deva';
    const logo = intro.querySelector<HTMLElement>(`.intro__logo--${script}`);
    const mark = brand?.querySelector<HTMLElement>(`.mark--${script}`);
    const bg = intro.querySelector<HTMLElement>('.intro__bg');

    if (logo && brand && mark && bg) {
      root.classList.add('intro-run');
      lenis?.stop();

      const from = logo.getBoundingClientRect();
      const to = mark.getBoundingClientRect();
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        root.classList.remove('intro-run');
        intro.style.display = 'none';
        lenis?.start();
      };

      gsap.set(logo, {
        position: 'fixed',
        left: from.left,
        top: from.top,
        width: from.width,
        height: from.height,
        margin: 0,
        transform: 'none',
      });

      const tl = gsap.timeline({
        delay: 1.15,
        defaults: { ease: 'power3.inOut' },
        onComplete: finish,
      });
      tl.to(bg, { yPercent: -100, duration: 1.15 }, 0).to(
        logo,
        {
          left: to.left,
          top: to.top,
          width: to.width,
          height: to.height,
          duration: 1.15,
        },
        0,
      );

      // Safety net: never leave the page covered.
      const safety = window.setTimeout(finish, 4200);
      cleanups.push(() => {
        window.clearTimeout(safety);
        tl.kill();
        finish();
      });
    } else {
      intro.style.display = 'none';
    }
  }
  try {
    sessionStorage.setItem('intro-seen', '1');
  } catch {}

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

    /* Opposing scroll drift for the poster wall */
    if (!noMotion) {
      all<HTMLElement>('[data-poster-column]').forEach((column) => {
        const direction = column.dataset.posterDirection === 'down' ? 1 : -1;

        gsap.fromTo(
          column,
          { y: () => -direction * window.innerHeight * 0.18 },
          {
            y: () => direction * window.innerHeight * 0.18,
            ease: 'none',
            scrollTrigger: {
              trigger: column.closest('[data-poster-wall]'),
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          },
        );
      });

      all<HTMLElement>('[data-poster-sheet]').forEach((sheet) => {
        const card = sheet.closest<HTMLElement>('[data-poster-card]');
        if (!card) return;

        const roller = sheet.querySelector<HTMLElement>('[data-poster-roller]');
        const unroll = gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: 'top 84%',
            end: 'top 45%',
            scrub: 0.7,
          },
        });

        unroll.fromTo(
          sheet,
          {
            clipPath: 'inset(0% 0% 92% 0%)',
            rotateX: -62,
            y: -18,
            transformOrigin: 'top center',
          },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            rotateX: 0,
            y: 0,
            ease: 'none',
          },
        );

        if (roller) {
          unroll.to(roller, { y: -16, autoAlpha: 0, ease: 'none' }, 0.72);
        }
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
