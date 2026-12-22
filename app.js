/* ==========================================================================
   PVR INOX — Customer Journey Strategy Presentation Controller
   Handles 16:9 stage scaling, navigation, overview grid, notes drawer,
   and live interactive slide widgets.
   ========================================================================== */

(() => {
  'use strict';

  const STAGE_W = 1600;
  const STAGE_H = 900;

  const SLIDE_META = [
    {
      num: '01',
      title: 'The Customer Journey Challenge',
      tag: 'Opening',
      time: '0:15 cue',
      cue: '“Quick show of hands—who here has abandoned a movie ticket right at checkout, or walked out annoyed at popcorn prices?”'
    },
    {
      num: '02',
      title: 'A 4-Hour Process Around a 2.5-Hour Film',
      tag: 'Scale & Reality',
      time: '0:30 cue',
      cue: '“If the movie flops, you blame the director. If the queue, checkout, or sound flops, you blame PVR INOX.”'
    },
    {
      num: '03',
      title: 'Awareness & Consideration',
      tag: 'Stages 1 & 2 of 6',
      time: '1:00 cue',
      cue: '“Before PVR INOX sells a single seat, its process has to beat your couch and streaming.”'
    },
    {
      num: '04',
      title: 'Purchase: The Silent Leak',
      tag: 'Stage 3 of 6',
      time: '0:45 cue',
      cue: '“This is the silent leak—the customer already wanted the movie, until the final payable screen changed their mind.”'
    },
    {
      num: '05',
      title: 'Delivery & Experience',
      tag: 'Stage 4 of 6',
      time: '1:00 cue',
      cue: '“A 15-minute interval serving hundreds of hungry people at once is textbook peak-load stress.”'
    },
    {
      num: '06',
      title: 'Post-Purchase & Retention',
      tag: 'Stages 5 & 6 of 6',
      time: '0:45 cue',
      cue: '“One smooth refund saves a customer for years. One ignored complaint goes straight onto Instagram and X.”'
    },
    {
      num: '07',
      title: 'Five Moments That Attract Customers',
      tag: 'Value Drivers',
      time: '1:00 cue',
      cue: '“Every attraction moment sells one of three things: speed, a deal, or something a phone screen can’t copy.”'
    },
    {
      num: '08',
      title: 'Five Moments That Lose Customers',
      tag: 'Attrition Leaks',
      time: '1:00 cue',
      cue: '“Customers rarely stop coming because of the seat—they leave because of fee surprises, ads, and queues.”'
    },
    {
      num: '09',
      title: 'Turning Friction Into Retention',
      tag: 'BPM Execution',
      time: '0:30 cue',
      cue: '“Not one of these needs a new multiplex—just tighter execution on the existing process.”'
    },
    {
      num: '10',
      title: 'Engineering the Moment',
      tag: 'Closing & Q&A',
      time: '0:15 cue',
      cue: 'Deliver “Bollywood builds the hype. PVR INOX engineers the moment.” cleanly, pause two seconds, and invite questions.'
    }
  ];

  const FORMAT_INFO = {
    IMAX: 'Giant wall-to-wall curved screen, dual laser projection & 12-channel precision audio.',
    '4DX': 'Motion-synced seats with wind, water, lightning, scent & fog effects tied to on-screen action.',
    SCREENX: '270° panoramic multi-projection expanding scenes onto the side walls of the auditorium.',
    LUXE: 'Boutique lounge aesthetics, plush recliners & gourmet in-seat hospitality.',
    INSIGNIA: 'Ultra-luxury tier with leather recliners, chef-curated dining & dedicated butler service.',
    PXL: 'PVR’s home-grown Premium Extra Large screen with 4K laser clarity & Dolby Atmos.',
    GOLD: 'Elevated comfort class with reclining seats, blankets, curated menus & priority entry.',
    BIGPIX: 'Wall-to-wall large-format canvas tuned for high-brightness theatrical spectacle.',
    PLAYHOUSE: 'Playful, vibrant auditoriums designed specifically for children & family outings.'
  };

  let current = 0;
  let scrollLocked = false;
  let touchStartY = null;
  let touchStartX = null;

  const stage = document.getElementById('deckStage');
  const slides = Array.from(document.querySelectorAll('.slide'));
  const progressRail = document.getElementById('progressRail');
  const counterEl = document.getElementById('slideCounter');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const overviewModal = document.getElementById('overviewModal');
  const overviewGrid = document.getElementById('overviewGrid');
  const overviewBtn = document.getElementById('overviewBtn');
  const notesDrawer = document.getElementById('notesDrawer');
  const notesBtn = document.getElementById('notesBtn');
  const fullscreenBtn = document.getElementById('fullscreenBtn');

  /* ------------------------------------------------------------------------
     1. Exact 16:9 Stage Scaling
     ------------------------------------------------------------------------ */
  function fitStage() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const scale = Math.min(vw / STAGE_W, vh / STAGE_H);
    stage.style.transform = `scale(${scale})`;
  }

  /* ------------------------------------------------------------------------
     2. Build Progress Segments & Overview Cards
     ------------------------------------------------------------------------ */
  function buildChrome() {
    progressRail.innerHTML = '';
    overviewGrid.innerHTML = '';

    SLIDE_META.forEach((meta, idx) => {
      const seg = document.createElement('button');
      seg.type = 'button';
      seg.className = 'progress-seg';
      seg.setAttribute('aria-label', `Go to slide ${meta.num}: ${meta.title}`);
      seg.innerHTML = `<span class="seg-tooltip">${meta.num} · ${meta.title}</span>`;
      seg.addEventListener('click', () => goTo(idx));
      progressRail.appendChild(seg);

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'ov-card';
      card.innerHTML = `
        <span class="ov-num">${meta.num}</span>
        <div class="ov-title">${meta.title}</div>
        <span class="ov-tag">${meta.tag}</span>
      `;
      card.addEventListener('click', () => {
        goTo(idx);
        toggleOverview(false);
      });
      overviewGrid.appendChild(card);
    });
  }

  /* ------------------------------------------------------------------------
     3. Slide Navigation
     ------------------------------------------------------------------------ */
  function goTo(index) {
    const target = Math.max(0, Math.min(slides.length - 1, index));
    if (target === current && slides[current].classList.contains('is-active')) return;

    const dir = target > current ? 1 : -1;
    const prevSlide = slides[current];
    const nextSlide = slides[target];

    prevSlide.classList.remove('is-active');
    prevSlide.classList.add(dir > 0 ? 'is-exit-left' : 'is-exit-right');
    setTimeout(() => {
      prevSlide.classList.remove('is-exit-left', 'is-exit-right');
    }, 660);

    current = target;
    nextSlide.classList.remove('is-exit-left', 'is-exit-right');
    nextSlide.classList.add('is-active');

    syncUI();
  }

  function syncUI() {
    const meta = SLIDE_META[current];
    counterEl.innerHTML = `<strong>${meta.num}</strong> / 10`;

    if (prevBtn) prevBtn.disabled = current === 0;
    if (nextBtn) nextBtn.disabled = current === slides.length - 1;

    Array.from(progressRail.children).forEach((seg, idx) => {
      seg.classList.toggle('is-active', idx === current);
      seg.classList.toggle('is-past', idx < current);
    });

    Array.from(overviewGrid.children).forEach((card, idx) => {
      card.classList.toggle('is-current', idx === current);
    });

    // Update Presenter Notes drawer
    document.getElementById('notesSlideNum').textContent = `Slide ${meta.num} · ${meta.tag}`;
    document.getElementById('notesSlideTitle').textContent = meta.title;
    document.getElementById('notesCueText').textContent = meta.cue;
    document.getElementById('notesTiming').textContent = `Suggested pacing: ${meta.time}`;
  }

  function toggleOverview(force) {
    const open = typeof force === 'boolean' ? force : !overviewModal.classList.contains('is-open');
    overviewModal.classList.toggle('is-open', open);
    overviewBtn.classList.toggle('is-active', open);
    if (open) toggleNotes(false);
  }

  function toggleNotes(force) {
    const open = typeof force === 'boolean' ? force : !notesDrawer.classList.contains('is-open');
    notesDrawer.classList.toggle('is-open', open);
    notesBtn.classList.toggle('is-active', open);
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  /* ------------------------------------------------------------------------
     4. Keyboard, Wheel & Touch Bindings
     ------------------------------------------------------------------------ */
  function bindEvents() {
    window.addEventListener('resize', fitStage);
    if (prevBtn) prevBtn.addEventListener('click', () => goTo(current - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goTo(current + 1));
    overviewBtn.addEventListener('click', () => toggleOverview());
    notesBtn.addEventListener('click', () => toggleNotes());
    fullscreenBtn.addEventListener('click', toggleFullscreen);

    document.getElementById('overviewCloseBtn').addEventListener('click', () => toggleOverview(false));
    document.getElementById('notesCloseBtn').addEventListener('click', () => toggleNotes(false));

    document.querySelectorAll('[data-goto]').forEach(el => {
      el.addEventListener('click', () => {
        const idx = parseInt(el.getAttribute('data-goto'), 10);
        if (!Number.isNaN(idx)) goTo(idx);
      });
    });

    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.key === 'Escape') {
        toggleOverview(false);
        toggleNotes(false);
        return;
      }

      if (overviewModal.classList.contains('is-open')) return;

      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
        case 'PageDown':
        case ' ':
          e.preventDefault();
          goTo(current + 1);
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
        case 'PageUp':
          e.preventDefault();
          goTo(current - 1);
          break;
        case 'Home':
          e.preventDefault();
          goTo(0);
          break;
        case 'End':
          e.preventDefault();
          goTo(slides.length - 1);
          break;
        case 'o':
        case 'O':
          e.preventDefault();
          toggleOverview();
          break;
        case 's':
        case 'S':
          e.preventDefault();
          toggleNotes();
          break;
        case 'f':
        case 'F':
          e.preventDefault();
          toggleFullscreen();
          break;
      }
    });

    // Debounced mouse wheel / trackpad navigation
    window.addEventListener('wheel', (e) => {
      if (overviewModal.classList.contains('is-open')) return;
      if (scrollLocked) return;
      const absY = Math.abs(e.deltaY);
      const absX = Math.abs(e.deltaX);
      const delta = absY >= absX ? e.deltaY : e.deltaX;
      if (Math.abs(delta) < 28) return;

      scrollLocked = true;
      if (delta > 0) goTo(current + 1);
      else goTo(current - 1);

      setTimeout(() => { scrollLocked = false; }, 680);
    }, { passive: true });

    // Touch swipe support
    window.addEventListener('touchstart', (e) => {
      touchStartY = e.touches[0].clientY;
      touchStartX = e.touches[0].clientX;
    }, { passive: true });

    window.addEventListener('touchend', (e) => {
      if (touchStartX === null || touchStartY === null) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) {
        goTo(dx < 0 ? current + 1 : current - 1);
      } else if (Math.abs(dy) > 65) {
        goTo(dy < 0 ? current + 1 : current - 1);
      }
      touchStartX = null;
      touchStartY = null;
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     5. Slide 2: Interactive PVR INOX Format Strip
     ------------------------------------------------------------------------ */
  function initFormatStrip() {
    const pills = document.querySelectorAll('.fmt-pill');
    const readout = document.getElementById('formatReadout');
    if (!pills.length || !readout) return;

    pills.forEach(pill => {
      pill.addEventListener('click', () => {
        pills.forEach(p => p.classList.remove('is-active'));
        pill.classList.add('is-active');
        const key = pill.getAttribute('data-format');
        readout.textContent = FORMAT_INFO[key] || '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Slide 4: Interactive Seat-Map & Fee-Shock Simulator
     ------------------------------------------------------------------------ */
  function initSeatSimulator() {
    const grid = document.getElementById('seatGridArea');
    if (!grid) return;

    const rows = [
      { id: 'A', prime: false, occ: [1, 2, 7, 8] },
      { id: 'B', prime: false, occ: [4, 5, 11] },
      { id: 'C', prime: true, occ: [3, 4, 9, 10] },
      { id: 'D', prime: true, occ: [5, 6] },
      { id: 'E', prime: true, occ: [1, 2, 6, 7, 12] }
    ];

    const selected = new Set(['D-7', 'D-8']);
    let weekendSurge = true;
    let bpmFix = false;

    const surgeBtn = document.getElementById('toggleSurge');
    const fixBtn = document.getElementById('toggleBpmFix');

    function renderSeats() {
      grid.innerHTML = '';
      rows.forEach(r => {
        const rowEl = document.createElement('div');
        rowEl.className = 'seat-row';

        const leftCode = document.createElement('span');
        leftCode.className = 'row-code';
        leftCode.textContent = r.id;
        rowEl.appendChild(leftCode);

        for (let s = 1; s <= 12; s++) {
          const btn = document.createElement('button');
          btn.type = 'button';
          const key = `${r.id}-${s}`;
          btn.className = 'seat-btn';
          if (r.prime) btn.classList.add('prime');
          if (s === 6) btn.classList.add('aisle-gap');
          if (r.occ.includes(s)) {
            btn.classList.add('occupied');
            btn.disabled = true;
            btn.setAttribute('aria-label', `Seat ${key} occupied`);
          } else {
            if (selected.has(key)) btn.classList.add('selected');
            btn.setAttribute('aria-label', `Seat ${key} ${r.prime ? 'Prime' : 'Classic'}`);
            btn.addEventListener('click', () => {
              if (selected.has(key)) {
                if (selected.size > 1) selected.delete(key);
              } else {
                if (selected.size >= 6) selected.delete(Array.from(selected)[0]);
                selected.add(key);
              }
              renderSeats();
              updateReceipt();
            });
          }
          rowEl.appendChild(btn);
        }

        const rightCode = document.createElement('span');
        rightCode.className = 'row-code';
        rightCode.textContent = r.id;
        rowEl.appendChild(rightCode);

        grid.appendChild(rowEl);
      });
    }

    function updateReceipt() {
      let baseTotal = 0;
      const list = Array.from(selected);
      list.forEach(key => {
        const row = key.split('-')[0];
        const isPrime = row === 'C' || row === 'D' || row === 'E';
        let price = isPrime ? 340 : 250;
        if (weekendSurge) price += 90;
        baseTotal += price;
      });

      const convenienceFee = list.length * 42;
      const gst = Math.round(convenienceFee * 0.18);
      const grandTotal = baseTotal + convenienceFee + gst;
      const pctJump = Math.round(((grandTotal - baseTotal) / baseTotal) * 100);

      document.getElementById('rcSeatCount').textContent = `${list.length} seat${list.length > 1 ? 's' : ''} (${list.join(', ')})`;

      const baseRow = document.getElementById('rcBaseRow');
      const feeRow = document.getElementById('rcFeeRow');
      const gstRow = document.getElementById('rcGstRow');
      const totalAmt = document.getElementById('rcGrandTotal');
      const shockPill = document.getElementById('rcShockPill');
      const timeoutNote = document.getElementById('rcTimeoutNote');

      if (bpmFix) {
        baseRow.querySelector('.rc-label').textContent = 'All-inclusive seat-map price';
        baseRow.querySelector('.rc-val').textContent = `₹${grandTotal}`;
        feeRow.style.display = 'none';
        gstRow.style.display = 'none';
        totalAmt.textContent = `₹${grandTotal}`;
        shockPill.textContent = '0% surprise at checkout';
        shockPill.className = 'shock-pill is-fixed';
        timeoutNote.innerHTML = '<span>✓ Exact total visible upfront — eliminates checkout sticker shock & reduces drop-off.</span>';
      } else {
        baseRow.querySelector('.rc-label').textContent = weekendSurge ? 'Base fare (Weekend surge applied)' : 'Base fare (Weekday standard)';
        baseRow.querySelector('.rc-val').textContent = `₹${baseTotal}`;
        feeRow.style.display = 'flex';
        gstRow.style.display = 'flex';
        feeRow.querySelector('.rc-val').textContent = `+ ₹${convenienceFee}`;
        gstRow.querySelector('.rc-val').textContent = `+ ₹${gst}`;
        totalAmt.textContent = `₹${grandTotal}`;
        shockPill.textContent = `+${pctJump}% fee jump`;
        shockPill.className = 'shock-pill';
        timeoutNote.innerHTML = '<span>⚠ UPI / OTP timeout risks releasing locked seats back into inventory.</span>';
      }
    }

    surgeBtn.addEventListener('click', () => {
      weekendSurge = !weekendSurge;
      surgeBtn.classList.toggle('is-on', weekendSurge);
      updateReceipt();
    });

    fixBtn.addEventListener('click', () => {
      bpmFix = !bpmFix;
      fixBtn.classList.toggle('is-on', bpmFix);
      updateReceipt();
    });

    // Step item focus sync
    document.querySelectorAll('.s4-step-item').forEach(item => {
      item.addEventListener('click', () => {
        document.querySelectorAll('.s4-step-item').forEach(i => i.classList.remove('is-active'));
        item.classList.add('is-active');
      });
    });

    renderSeats();
    updateReceipt();
  }

  /* ------------------------------------------------------------------------
     7. Slide 5: Delivery Phase Spotlight
     ------------------------------------------------------------------------ */
  function initDeliveryPhases() {
    const nodes = document.querySelectorAll('.phase-node');
    nodes.forEach(node => {
      node.addEventListener('click', () => {
        nodes.forEach(n => n.classList.remove('is-active'));
        node.classList.add('is-active');
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. Slide 7: Expandable Attraction Pillars
     ------------------------------------------------------------------------ */
  function initAttractPillars() {
    const pillars = document.querySelectorAll('.attract-pillar');
    pillars.forEach(p => {
      p.addEventListener('click', () => {
        pillars.forEach(el => el.classList.remove('is-expanded'));
        p.classList.add('is-expanded');
      });
    });
  }

  /* ------------------------------------------------------------------------
     9. Slide 8: Loss Moments + Waterfall Highlight Sync
     ------------------------------------------------------------------------ */
  function initLossWaterfall() {
    const rows = document.querySelectorAll('.loss-row');
    const bars = document.querySelectorAll('.wf-bar');

    function activate(idx) {
      rows.forEach((r, i) => r.classList.toggle('is-active', i === idx));
      bars.forEach((b, i) => {
        b.style.opacity = i === idx ? '1' : '0.45';
        b.style.filter = i === idx ? 'drop-shadow(0 0 12px rgba(240,82,82,0.7))' : 'none';
      });
    }

    rows.forEach((r, i) => {
      r.addEventListener('click', () => activate(i));
      r.addEventListener('mouseenter', () => activate(i));
    });

    bars.forEach((b, i) => {
      b.style.cursor = 'pointer';
      b.style.transition = 'opacity 0.25s ease, filter 0.25s ease';
      b.addEventListener('click', () => activate(i));
    });
  }

  /* ------------------------------------------------------------------------
     10. Slide 9: BPM State Switcher (Friction vs Re-Engineered vs Full Flow)
     ------------------------------------------------------------------------ */
  function initBpmToggle() {
    const matrix = document.getElementById('bpmMatrix');
    const buttons = document.querySelectorAll('.state-btn');
    if (!matrix || !buttons.length) return;

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        const mode = btn.getAttribute('data-mode');
        matrix.classList.remove('mode-before', 'mode-after');
        if (mode === 'before') matrix.classList.add('mode-before');
        if (mode === 'after') matrix.classList.add('mode-after');
      });
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  fitStage();
  buildChrome();
  syncUI();
  bindEvents();
  initFormatStrip();
  initSeatSimulator();
  initDeliveryPhases();
  initAttractPillars();
  initLossWaterfall();
  initBpmToggle();

  const slideParam = new URLSearchParams(window.location.search).get('slide');
  if (slideParam) {
    const idx = parseInt(slideParam, 10) - 1;
    if (!Number.isNaN(idx) && idx >= 0 && idx < slides.length) {
      slides.forEach((s, i) => s.classList.toggle('is-active', i === idx));
      current = idx;
      syncUI();
    }
  }
})();
