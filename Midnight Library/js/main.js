/**
 * The Midnight Library — Main Orchestrator
 * Coordinates GSAP ScrollTrigger door-opening sequence, Three.js revolving rotunda,
 * Moonlit Chamber reveal, Mood Oracle, Secret Discoveries, and Interactive Reader.
 */
(function (global) {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const { Data, Library3D, Reader, Secrets } = global.MidnightLibrary;
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let activeWingIndex = 0;
    let selectedMood = 'Mystery';
    let doorsOpened = false;
    let entranceST = null;
    let revolvingST = null;

    // -----------------------------------------------------------------------
    // 1. Starry Midnight Sky Canvas
    // -----------------------------------------------------------------------
    function initStarfield() {
      const canvas = document.getElementById('starfield-canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      let stars = [];
      let w = 0;
      let h = 0;

      function resize() {
        w = canvas.width = canvas.clientWidth || window.innerWidth;
        h = canvas.height = canvas.clientHeight || window.innerHeight;
        stars = Array.from({ length: 140 }, () => ({
          x: Math.random() * w,
          y: Math.random() * h * 0.78,
          r: 0.5 + Math.random() * 1.6,
          a: 0.25 + Math.random() * 0.75,
          speed: 0.4 + Math.random() * 1.4,
          phase: Math.random() * Math.PI * 2
        }));
      }

      function draw(now) {
        ctx.clearRect(0, 0, w, h);
        const t = now * 0.001;
        stars.forEach((s) => {
          const alpha = reducedMotion ? s.a : s.a * (0.55 + 0.45 * Math.sin(t * s.speed + s.phase));
          ctx.fillStyle = `rgba(243, 232, 255, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        });
        if (!reducedMotion) requestAnimationFrame(draw);
      }

      resize();
      window.addEventListener('resize', resize);
      requestAnimationFrame(draw);
    }

    // -----------------------------------------------------------------------
    // 2. Ambient Midnight Chime / Drone (Optional Toggle)
    // -----------------------------------------------------------------------
    const AudioAtmosphere = {
      ctx: null,
      enabled: false,
      gain: null,
      toggle() {
        const btn = document.getElementById('audio-toggle');
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          this.ctx = new AC();
          this.gain = this.ctx.createGain();
          this.gain.gain.value = 0.001;
          this.gain.connect(this.ctx.destination);

          // Soft celestial chord drone
          [110, 164.81, 220, 277.18].forEach((freq, i) => {
            const osc = this.ctx.createOscillator();
            osc.type = i % 2 === 0 ? 'sine' : 'triangle';
            osc.frequency.value = freq;
            const subGain = this.ctx.createGain();
            subGain.gain.value = 0.018 / (i + 1);
            osc.connect(subGain);
            subGain.connect(this.gain);
            osc.start();
          });
        }
        if (this.ctx.state === 'suspended') this.ctx.resume();
        this.enabled = !this.enabled;
        this.gain.gain.setTargetAtTime(this.enabled ? 0.55 : 0.0001, this.ctx.currentTime, 0.35);
        if (btn) {
          btn.classList.toggle('is-active', this.enabled);
          btn.setAttribute('aria-pressed', String(this.enabled));
          btn.title = this.enabled ? 'Mute midnight ambience' : 'Play midnight ambience';
        }
      },
      chime() {
        if (!this.enabled || !this.ctx) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.6);
        g.gain.setValueAtTime(0.05, this.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 1.2);
        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 1.25);
      }
    };

    const audioBtn = document.getElementById('audio-toggle');
    if (audioBtn) audioBtn.addEventListener('click', () => AudioAtmosphere.toggle());

    // -----------------------------------------------------------------------
    // 3. Entrance Door-Opening Choreography (Slow Scroll-Driven + Smooth Enter)
    // -----------------------------------------------------------------------
    function clamp(v, min, max) {
      return Math.max(min, Math.min(max, v));
    }

    function smoothstep(t) {
      return t * t * (3 - 2 * t);
    }

    function initEntranceSequence() {
      const track = document.getElementById('entrance-track');
      const entrance = document.getElementById('entrance');
      const doorLeft = document.getElementById('door-left');
      const doorRight = document.getElementById('door-right');
      const portalRig = document.getElementById('portal-rig');
      const portalArch = document.getElementById('portal-arch-layer');
      const heroCopy = document.getElementById('hero-copy');
      const seamGlow = document.getElementById('door-seam-glow');
      const chamberPeek = document.getElementById('chamber-peek');
      const enterBtn = document.getElementById('enter-library-btn');
      const scrollCue = document.getElementById('entrance-scroll-cue');

      if (!track || !entrance || !doorLeft || !doorRight) return;

      let targetP = 0;
      let currentP = 0;
      let autoGlideRaf = null;

      function applyEntranceProgress(p) {
        doorsOpened = p > 0.32;
        entrance.classList.toggle('doors-ajar', p > 0.05);

        const heroT = smoothstep(clamp(p / 0.2, 0, 1));
        if (heroCopy) {
          heroCopy.style.opacity = String(1 - heroT);
          heroCopy.style.transform = `translate(-50%, calc(-48% - ${heroT * 34}px))`;
          heroCopy.style.pointerEvents = p > 0.12 ? 'none' : 'auto';
        }
        if (scrollCue) {
          const cueT = clamp(p / 0.14, 0, 1);
          scrollCue.style.opacity = String(1 - cueT);
          scrollCue.style.pointerEvents = p > 0.1 ? 'none' : 'auto';
        }

        // Slow, majestic inward swing from 0deg -> 96deg between p=0.05 and p=0.72
        const doorT = smoothstep(clamp((p - 0.05) / 0.67, 0, 1));
        const angle = doorT * 96;
        const doorDim = 1 - doorT * 0.22;
        doorLeft.style.transform = `rotateY(${angle.toFixed(2)}deg)`;
        doorRight.style.transform = `rotateY(${(-angle).toFixed(2)}deg)`;
        doorLeft.style.filter = `drop-shadow(0 0 28px rgba(0,0,0,0.85)) brightness(${doorDim.toFixed(2)})`;
        doorRight.style.filter = `drop-shadow(0 0 28px rgba(0,0,0,0.85)) brightness(${doorDim.toFixed(2)})`;

        if (seamGlow) {
          const seamIn = clamp(p / 0.15, 0, 1);
          const seamOut = 1 - clamp((p - 0.18) / 0.28, 0, 1);
          seamGlow.style.opacity = String((0.25 + seamIn * 0.75) * seamOut);
        }

        if (chamberPeek) {
          const peekScale = 0.94 + doorT * 0.1;
          const peekBright = 0.52 + doorT * 0.56;
          chamberPeek.style.transform = `scale(${peekScale.toFixed(3)})`;
          chamberPeek.style.filter = `brightness(${peekBright.toFixed(2)})`;
        }

        // Gentle glide into the open archway from p=0.64 -> 1.0
        const zoomT = smoothstep(clamp((p - 0.64) / 0.36, 0, 1));
        if (portalRig) {
          portalRig.style.transform = `scale(${(1 + zoomT * 0.42).toFixed(3)})`;
        }
        if (portalArch) {
          portalArch.style.opacity = String(1 - zoomT * 0.85);
        }
      }

      function computeTargetProgress() {
        const rect = track.getBoundingClientRect();
        const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
        targetP = clamp(-rect.top / maxScroll, 0, 1);
      }

      function tick() {
        const diff = targetP - currentP;
        if (Math.abs(diff) > 0.0005) {
          currentP += diff * (reducedMotion ? 0.35 : 0.12);
          applyEntranceProgress(currentP);
        }
        requestAnimationFrame(tick);
      }

      window.addEventListener('scroll', computeTargetProgress, { passive: true });
      window.addEventListener('resize', computeTargetProgress);
      computeTargetProgress();
      applyEntranceProgress(targetP);
      requestAnimationFrame(tick);

      // Slow cinematic scroll when clicking "Enter the Library" or the scroll cue
      function smoothGlideIntoChamber() {
        AudioAtmosphere.chime();
        const maxScroll = Math.max(0, track.offsetTop + track.offsetHeight - window.innerHeight);
        const targetY = maxScroll + 40;
        const startY = window.scrollY;
        const distance = targetY - startY;
        if (distance <= 10) {
          document.getElementById('chamber')?.scrollIntoView({ behavior: 'smooth' });
          return;
        }

        if (autoGlideRaf) cancelAnimationFrame(autoGlideRaf);
        const duration = reducedMotion ? 400 : 2200;
        const startTime = performance.now();

        const cancelGlide = () => {
          if (autoGlideRaf) {
            cancelAnimationFrame(autoGlideRaf);
            autoGlideRaf = null;
          }
          window.removeEventListener('wheel', cancelGlide);
          window.removeEventListener('touchstart', cancelGlide);
        };
        window.addEventListener('wheel', cancelGlide, { passive: true, once: true });
        window.addEventListener('touchstart', cancelGlide, { passive: true, once: true });

        function step(now) {
          const t = clamp((now - startTime) / duration, 0, 1);
          const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          window.scrollTo(0, startY + distance * eased);
          if (t < 1) {
            autoGlideRaf = requestAnimationFrame(step);
          } else {
            autoGlideRaf = null;
          }
        }
        autoGlideRaf = requestAnimationFrame(step);
      }

      if (enterBtn) enterBtn.addEventListener('click', smoothGlideIntoChamber);
      if (scrollCue) scrollCue.addEventListener('click', smoothGlideIntoChamber);

      if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
      }
    }

    // -----------------------------------------------------------------------
    // 4. Revolving 3D Library + 4 Wings Showcase
    // -----------------------------------------------------------------------
    function renderWingHud(index) {
      activeWingIndex = index;
      const wing = Data.WINGS[index];
      const book = Data.BOOKS[wing.bookId];
      if (!wing || !book) return;

      const card = document.getElementById('wing-hud-card');
      if (card) {
        card.style.setProperty('--wing-accent', wing.accentHex);
      }

      document.getElementById('wing-hud-badge').textContent = `${wing.symbol} ${wing.name} · ${wing.genre}`;
      document.getElementById('wing-hud-title').textContent = book.title;
      document.getElementById('wing-hud-desc').textContent = wing.atmosphere + ' ' + book.blurb;

      const coverEl = document.getElementById('wing-hud-cover');
      if (coverEl) {
        coverEl.src = book.coverImage;
        coverEl.alt = `${book.title} cover`;
      }

      const openBtn = document.getElementById('wing-hud-open-btn');
      if (openBtn) {
        openBtn.dataset.bookId = book.id;
      }

      document.querySelectorAll('.wing-tab').forEach((tab, idx) => {
        tab.classList.toggle('is-active', idx === index);
        tab.setAttribute('aria-selected', String(idx === index));
      });
    }

    function initRevolvingLibrary() {
      const canvas = document.getElementById('library-3d-canvas');
      const threeOk = Library3D.init(canvas, {
        reducedMotion,
        onBookClick: (bookId) => {
          AudioAtmosphere.chime();
          Reader.openBook(bookId);
        }
      });

      if (!threeOk) {
        document.getElementById('revolving-stage')?.classList.add('webgl-fallback');
      }

      renderWingHud(0);

      // Wing Hud Open Book Button
      const openBtn = document.getElementById('wing-hud-open-btn');
      if (openBtn) {
        openBtn.addEventListener('click', () => {
          AudioAtmosphere.chime();
          Reader.openBook(openBtn.dataset.bookId || Data.WINGS[activeWingIndex].bookId);
        });
      }

      // Wing Quick-Jump Tabs
      document.querySelectorAll('.wing-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          const idx = Number(tab.dataset.wingIndex || 0);
          renderWingHud(idx);
          const frac = idx / 3;
          Library3D.setScrollProgress(frac);

          if (revolvingST) {
            const targetScroll = revolvingST.start + (revolvingST.end - revolvingST.start) * (idx / 3.15 + 0.02);
            window.scrollTo({ top: targetScroll, behavior: reducedMotion ? 'auto' : 'smooth' });
          }
        });
      });

      // Scroll-driven GSAP ScrollTrigger rotation over the 4 wings
      const track = document.getElementById('revolving');
      if (track && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined' && !reducedMotion) {
        revolvingST = ScrollTrigger.create({
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
          onUpdate: (self) => {
            Library3D.setScrollProgress(self.progress);
            const wingIdx = Math.min(3, Math.floor(self.progress * 3.999));
            if (wingIdx !== activeWingIndex) {
              renderWingHud(wingIdx);
            }
          }
        });
      }

      // Render Clean 3D Hardcover Tome Editions inside #wings
      const grid = document.getElementById('wings-collection-grid');
      if (grid) {
        grid.innerHTML = Data.WINGS.map((wing) => {
          const book = Data.BOOKS[wing.bookId];
          return `
            <article class="tome-card" data-book-id="${book.id}" style="--wing-accent:${wing.accentHex}">
              <div class="tome-stage">
                <div class="tome-book">
                  <img src="${book.coverImage}" alt="${book.title} cover" loading="lazy">
                </div>
              </div>
              <div class="tome-meta">
                <span class="eyebrow">${wing.symbol} ${wing.name}</span>
                <h3>${book.title}</h3>
                <p>${book.blurb}</p>
                <button class="tome-cta" type="button" data-open-book="${book.id}">Read Story →</button>
              </div>
            </article>
          `;
        }).join('');

        grid.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-open-book]');
          const card = e.target.closest('[data-book-id]');
          const id = btn ? btn.dataset.openBook : card ? card.dataset.bookId : null;
          if (id) {
            AudioAtmosphere.chime();
            Reader.openBook(id);
          }
        });
      }
    }

    // -----------------------------------------------------------------------
    // 5. Mood Oracle ("Find a Story That Finds You")
    // -----------------------------------------------------------------------
    function initMoodOracle() {
      function selectMood(mood) {
        selectedMood = mood;
        const bookId = Data.MOOD_TO_BOOK[mood] || 'unwritten-door';
        const book = Data.BOOKS[bookId];
        const wing = Data.WINGS.find((w) => w.id === book.wingId);

        document.querySelectorAll('.mood-btn').forEach((btn) => {
          const active = btn.dataset.mood === mood;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', String(active));
        });

        const oracleCard = document.getElementById('oracle-result-card');
        if (oracleCard && wing) {
          oracleCard.style.setProperty('--wing-accent', wing.accentHex);
        }

        document.getElementById('oracle-cover-img').src = book.coverImage;
        document.getElementById('oracle-cover-img').alt = `${book.title} cover`;
        document.getElementById('oracle-tagline').textContent = `${book.symbol} ${book.moodTagline} · ${book.wingName}`;
        document.getElementById('oracle-title').textContent = book.title;
        document.getElementById('oracle-desc').textContent = book.blurb;
        document.getElementById('oracle-read-btn').dataset.bookId = book.id;
      }

      document.querySelectorAll('.mood-btn').forEach((btn) => {
        btn.addEventListener('click', () => selectMood(btn.dataset.mood));
      });

      const readBtn = document.getElementById('oracle-read-btn');
      if (readBtn) {
        readBtn.addEventListener('click', () => {
          AudioAtmosphere.chime();
          Reader.openBook(readBtn.dataset.bookId || 'unwritten-door');
        });
      }

      selectMood(selectedMood);
    }

    // -----------------------------------------------------------------------
    // 6. Bookmark Resume Pill & Mobile Nav & Secret Vault Button
    // -----------------------------------------------------------------------
    function syncBookmarkNav(bm) {
      const pill = document.getElementById('resume-bookmark-pill');
      if (!pill) return;
      if (bm && bm.bookId && Data.BOOKS[bm.bookId]) {
        pill.classList.remove('is-hidden');
        pill.textContent = `★ Resume: ${bm.title}`;
        pill.onclick = () => Reader.openBook(bm.bookId, bm.chapterIndex, bm.chosenEndingId);
      } else {
        pill.classList.add('is-hidden');
      }
    }

    function initNavigationAndVault() {
      const mobileToggle = document.getElementById('mobile-nav-toggle');
      const navLinks = document.getElementById('nav-links');
      if (mobileToggle && navLinks) {
        mobileToggle.addEventListener('click', () => {
          const open = navLinks.classList.toggle('is-open');
          mobileToggle.setAttribute('aria-expanded', String(open));
        });
        navLinks.querySelectorAll('a').forEach((a) => {
          a.addEventListener('click', () => {
            navLinks.classList.remove('is-open');
            mobileToggle.setAttribute('aria-expanded', 'false');
          });
        });
      }

      document.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener('click', (e) => {
          const id = link.getAttribute('href').slice(1);
          const target = id ? document.getElementById(id) : null;
          if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
          }
        });
      });

      const secretReadBtn = document.getElementById('secret-read-btn');
      if (secretReadBtn) {
        secretReadBtn.addEventListener('click', () => {
          AudioAtmosphere.chime();
          Reader.openBook('thirteenth-hour');
        });
      }
    }

    // Boot Sequence
    initStarfield();
    Reader.init({ onBookmarkChange: syncBookmarkNav });
    Secrets.init({
      onUnlock: () => AudioAtmosphere.chime()
    });
    initEntranceSequence();
    initRevolvingLibrary();
    initMoodOracle();
    initNavigationAndVault();
    syncBookmarkNav(Reader.getBookmark());
  });
})(window);
