// ── EVOLVE ANIMATIONS v2 ──

document.addEventListener('DOMContentLoaded', () => {

  // ── PAGE ENTRANCE ──
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.5s ease';
  setTimeout(() => { document.body.style.opacity = '1'; }, 30);

  // ── SMOOTH PAGE TRANSITIONS ──
  document.querySelectorAll('a').forEach(link => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('http') || href.startsWith('mailto') || href.startsWith('tel') || href.startsWith('#')) return;
    link.addEventListener('click', (e) => {
      e.preventDefault();
      document.body.style.opacity = '0';
      setTimeout(() => { window.location.href = href; }, 300);
    });
  });

  // ── SMOOTH SCROLL ──
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ── NAV SCROLL EFFECT ──
  const nav = document.querySelector('nav');
  if (nav) {
    window.addEventListener('scroll', () => {
      nav.style.background = window.scrollY > 40
        ? 'rgba(10,10,10,0.97)'
        : 'rgba(10,10,10,0.85)';
    }, { passive: true });
  }

  // ── HERO TITLE STAGGER ──
  const heroTitle = document.querySelector('.hero-title');
  if (heroTitle) {
    const lines = heroTitle.innerHTML.replace(/<br\/>/g,'<br>').split('<br>');
    heroTitle.innerHTML = lines.map((line, i) =>
      `<span style="display:block;opacity:0;transform:translateY(20px);transition:opacity 0.7s ease ${0.1+i*0.15}s,transform 0.7s cubic-bezier(0.16,1,0.3,1) ${0.1+i*0.15}s">${line}</span>`
    ).join('');
    setTimeout(() => {
      heroTitle.querySelectorAll('span').forEach(s => {
        s.style.opacity = '1';
        s.style.transform = 'translateY(0)';
      });
    }, 80);
  }

  // ── HERO STATS ENTRANCE ──
  const statPills = document.querySelectorAll('.stat-pill');
  statPills.forEach((pill, i) => {
    pill.style.opacity = '0';
    pill.style.transform = 'translateY(16px)';
    pill.style.transition = `opacity 0.6s ease ${0.5 + i * 0.1}s, transform 0.6s cubic-bezier(0.16,1,0.3,1) ${0.5 + i * 0.1}s`;
    setTimeout(() => {
      pill.style.opacity = '1';
      pill.style.transform = 'translateY(0)';
    }, 80);
  });

  // ── COUNTER ANIMATION ──
  function animateCounter(el, target, suffix, duration) {
    duration = duration || 1400;
    const isDecimal = target % 1 !== 0;
    const start = performance.now();
    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = eased * target;
      el.textContent = isDecimal ? current.toFixed(1) + suffix : Math.floor(current) + suffix;
      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = (isDecimal ? target.toFixed(1) : target) + suffix;
    }
    requestAnimationFrame(update);
  }

  // ── SCROLL REVEAL ENGINE ──
  const revealEls = new Map();

  function registerReveal(el, options) {
    options = options || {};
    const delay = options.delay || 0;
    const distance = options.distance !== undefined ? options.distance : 28;
    const duration = options.duration || 700;
    const easing = options.easing || 'cubic-bezier(0.16,1,0.3,1)';

    el.style.opacity = '0';
    el.style.transform = 'translateY(' + distance + 'px)';
    el.style.transition = 'opacity ' + duration + 'ms ease ' + delay + 'ms, transform ' + duration + 'ms ' + easing + ' ' + delay + 'ms';
    el.style.willChange = 'opacity, transform';

    revealEls.set(el, { options: options, revealed: false });
  }

  function revealEl(el) {
    el.style.opacity = '1';
    el.style.transform = 'translateY(0)';
    el.style.willChange = 'auto';
    const data = revealEls.get(el);
    if (data) data.revealed = true;
  }

  const observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        const data = revealEls.get(entry.target);
        if (data && !data.revealed) {
          revealEl(entry.target);
          // Counter on child
          const counter = entry.target.querySelector('[data-count]');
          if (counter) {
            const target = parseFloat(counter.getAttribute('data-count'));
            const suffix = counter.getAttribute('data-suffix') || '';
            setTimeout(function() { animateCounter(counter, target, suffix); }, 200);
          }
          // Counter on self
          if (entry.target.hasAttribute('data-count')) {
            const target = parseFloat(entry.target.getAttribute('data-count'));
            const suffix = entry.target.getAttribute('data-suffix') || '';
            setTimeout(function() { animateCounter(entry.target, target, suffix); }, 200);
          }
        }
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  function observeEl(el) {
    observer.observe(el);
  }

  // ── SECTION LABELS ──
  document.querySelectorAll('.section-label, .cta-label, .phase-num, .roadmap-phase').forEach(function(el) {
    registerReveal(el, { delay: 0, distance: 14, duration: 500 });
    observeEl(el);
  });

  // ── HEADINGS ──
  document.querySelectorAll('section h2, .page-hero h1, .ceo-section-header h2, .architect-text h2').forEach(function(el) {
    registerReveal(el, { delay: 60, distance: 22, duration: 650 });
    observeEl(el);
  });

  // ── SUBHEADS & PARAGRAPHS ──
  document.querySelectorAll('.section-sub, .pos-quote, .free-resources-header p, .apply-header p, .cta-sub').forEach(function(el) {
    registerReveal(el, { delay: 120, distance: 18, duration: 600 });
    observeEl(el);
  });

  // ── STAGGERED CARD GRIDS ──
  function staggerGrid(selector, delayBase, delayStep) {
    delayBase = delayBase || 0;
    delayStep = delayStep || 80;
    document.querySelectorAll(selector).forEach(function(el, i) {
      registerReveal(el, { delay: delayBase + i * delayStep, distance: 24, duration: 650 });
      observeEl(el);
    });
  }

  staggerGrid('.proof-card', 0, 90);
  staggerGrid('.pos-card', 0, 70);
  staggerGrid('.roadmap-item', 0, 80);
  staggerGrid('.value-item', 0, 80);
  staggerGrid('.feature-card', 0, 90);
  staggerGrid('.success-card', 0, 90);
  staggerGrid('.insight-card', 0, 100);
  staggerGrid('.prog-main-card', 0, 100);
  staggerGrid('.prog-secondary-card', 0, 120);

  // ── PHASE CARDS ──
  var phaseIndex = 0;
  document.querySelectorAll('.phase').forEach(function(el) {
    if (el.classList.contains('phase-divider')) return;
    registerReveal(el, { delay: phaseIndex * 120, distance: 20, duration: 700 });
    observeEl(el);
    phaseIndex++;
  });

  // ── FAQ ITEMS ──
  document.querySelectorAll('.faq-item').forEach(function(el, i) {
    registerReveal(el, { delay: i * 40, distance: 12, duration: 500 });
    observeEl(el);
  });

  // ── CTA BAND ──
  var ctaInner = document.querySelector('.cta-inner');
  if (ctaInner) {
    registerReveal(ctaInner, { delay: 0, distance: 24, duration: 700 });
    observeEl(ctaInner);
  }

  // ── CEO BLOCK ──
  var ceoBlock = document.querySelector('.ceo-block');
  if (ceoBlock) {
    registerReveal(ceoBlock, { delay: 0, distance: 30, duration: 800 });
    observeEl(ceoBlock);
  }

  // ── ARCHITECT BAND ──
  var archInner = document.querySelector('.architect-inner');
  if (archInner) {
    registerReveal(archInner, { delay: 0, distance: 20, duration: 600 });
    observeEl(archInner);
  }

  // ── RESOURCES CARD ──
  document.querySelectorAll('.resources-card').forEach(function(el, i) {
    registerReveal(el, { delay: i * 100, distance: 20, duration: 600 });
    observeEl(el);
  });

  // ── APPLY FORM ──
  var applyForm = document.querySelector('.apply-form-wrap');
  if (applyForm) {
    registerReveal(applyForm, { delay: 0, distance: 28, duration: 700 });
    observeEl(applyForm);
  }

  // ── COUNTER SETUP on STAT NUMS ──
  document.querySelectorAll('.stat-num').forEach(function(el) {
    var text = el.textContent.trim();
    var match = text.match(/^(\d+\.?\d*)(.*)/);
    if (match) {
      var num = parseFloat(match[1]);
      var suffix = match[2] || '';
      el.setAttribute('data-count', num);
      el.setAttribute('data-suffix', suffix);
      el.textContent = '0' + suffix;
    }
  });

  document.querySelectorAll('.big-stat').forEach(function(el) {
    var text = el.textContent.trim();
    var match = text.match(/^(\d+\.?\d*)(.*)/);
    if (match) {
      var num = parseFloat(match[1]);
      var suffix = match[2] || '';
      el.setAttribute('data-count', num);
      el.setAttribute('data-suffix', suffix);
      el.textContent = '0' + suffix;
    }
  });

  document.querySelectorAll('.ch-num').forEach(function(el) {
    var text = el.textContent.trim();
    var match = text.match(/^(\d+\.?\d*)(.*)/);
    if (match) {
      var num = parseFloat(match[1]);
      var suffix = match[2] || '';
      el.setAttribute('data-count', num);
      el.setAttribute('data-suffix', suffix);
      el.textContent = '0' + suffix;
      var parent = el.closest('.ch-stat') || el;
      registerReveal(parent, { delay: 0, distance: 16, duration: 600 });
      observeEl(parent);
    }
  });

  // ── HOVER LIFT — CARDS ──
  var liftCards = '.roadmap-item, .value-item, .feature-card, .success-card, .proof-card, .prog-main-card, .prog-secondary-card';
  document.querySelectorAll(liftCards).forEach(function(card) {
    if (card.classList.contains('phase-divider')) return;
    card.addEventListener('mouseenter', function() {
      card.style.transform = 'translateY(-4px)';
    });
    card.addEventListener('mouseleave', function() {
      card.style.transform = 'translateY(0)';
    });
  });

  // ── PHASE CARD HOVER ──
  document.querySelectorAll('.phase').forEach(function(phase) {
    if (phase.classList.contains('phase-divider')) return;
    phase.style.transition = 'background 0.3s, transform 0.35s cubic-bezier(0.16,1,0.3,1)';
    phase.addEventListener('mouseenter', function() {
      phase.style.background = 'var(--black-card2)';
      phase.style.transform = 'translateY(-3px)';
    });
    phase.addEventListener('mouseleave', function() {
      phase.style.background = 'var(--black-card)';
      phase.style.transform = 'translateY(0)';
    });
  });

  // ── POS CARD ICON PULSE ──
  document.querySelectorAll('.pos-card').forEach(function(card) {
    var icon = card.querySelector('.pos-icon');
    if (!icon) return;
    icon.style.transition = 'transform 0.3s cubic-bezier(0.16,1,0.3,1)';
    card.addEventListener('mouseenter', function() {
      icon.style.transform = 'scale(1.2)';
    });
    card.addEventListener('mouseleave', function() {
      icon.style.transform = 'scale(1)';
    });
  });

  // ── FAQ ACCORDION ──
  document.querySelectorAll('.faq-q').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var item = btn.closest('.faq-item');
      var isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(function(i) { i.classList.remove('open'); });
      if (!isOpen) item.classList.add('open');
    });
  });

  // ── RADIO CARD SELECTION ──
  document.querySelectorAll('.radio-option').forEach(function(opt) {
    opt.addEventListener('click', function() {
      document.querySelectorAll('.radio-option').forEach(function(o) { o.classList.remove('selected'); });
      opt.classList.add('selected');
      var radio = opt.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;
    });
  });

  // ── FILE UPLOAD HANDLER ──
  var upload = document.getElementById('screenshotUpload');
  var preview = document.getElementById('uploadPreview');
  if (upload && preview) {
    upload.addEventListener('change', function() {
      preview.innerHTML = '';
      Array.from(upload.files).slice(0, 4).forEach(function(file) {
        var chip = document.createElement('div');
        if (!['image/jpeg','image/png','image/webp'].includes(file.type)) {
          chip.className = 'upload-chip error';
          chip.textContent = file.name + ' — wrong format';
        } else if (file.size > 500 * 1024) {
          chip.className = 'upload-chip error';
          chip.textContent = file.name + ' — over 500KB';
        } else {
          chip.className = 'upload-chip success';
          chip.textContent = '✓ ' + file.name;
        }
        preview.appendChild(chip);
      });
    });
  }

  // ── INJECT EXTRA CSS ──
  var style = document.createElement('style');
  style.textContent = [
    '.faq-q span { transition: transform 0.3s cubic-bezier(0.16,1,0.3,1); display: inline-block; }',
    '.faq-item.open .faq-q span { transform: rotate(45deg); }',
    '.faq-item.open .faq-q { color: var(--white); }',
    '.roadmap-item, .value-item, .feature-card, .success-card, .proof-card, .prog-main-card, .prog-secondary-card {',
    '  transition: background 0.25s, transform 0.35s cubic-bezier(0.16,1,0.3,1) !important; }',
    '.insight-card { transition: border-color 0.25s, transform 0.3s cubic-bezier(0.16,1,0.3,1) !important; }',
    '.insight-card:hover { border-color: var(--red-border) !important; transform: translateY(-2px) !important; }',
    '@keyframes shimmer { 0% { background-position: -200% center; } 100% { background-position: 200% center; } }',
    '.btn-primary:active { transform: translateY(0) scale(0.97) !important; transition: transform 0.1s !important; }',
    '.btn-ghost:active { transform: translateY(0) scale(0.97) !important; }',
  ].join('\n');
  document.head.appendChild(style);

});

// ── SUBMIT HANDLER ──
function handleSubmit() {
  var name = document.getElementById('fullname').value.trim();
  var email = document.getElementById('email').value.trim();
  var age = document.getElementById('age').value.trim();
  var location = document.getElementById('location').value.trim();
  var reason = document.querySelector('input[name="reason"]:checked');
  if (!name || !email || !age || !location) { alert('Please fill in all your details.'); return; }
  if (!reason) { alert('Please select your reason for joining.'); return; }
  var btn = document.getElementById('submitBtn');
  btn.textContent = 'Submitting...';
  btn.disabled = true;
  document.getElementById('formWrap').style.display = 'none';
  document.getElementById('thankYouState').classList.add('visible');
}
