// ── EVOLVE ANIMATIONS v3 ──

document.addEventListener('DOMContentLoaded', function() {

  // ── PAGE ENTRANCE ──
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.4s ease';
  setTimeout(function() { document.body.style.opacity = '1'; }, 30);

  // ── SMOOTH PAGE TRANSITIONS ──
  document.querySelectorAll('a').forEach(function(link) {
    var href = link.getAttribute('href');
    if (!href || href.startsWith('http') || href.startsWith('mailto') || href.startsWith('tel') || href.startsWith('#')) return;
    link.addEventListener('click', function(e) {
      e.preventDefault();
      document.body.style.opacity = '0';
      setTimeout(function() { window.location.href = href; }, 280);
    });
  });

  // ── SMOOTH SCROLL ──
  document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
    anchor.addEventListener('click', function(e) {
      var target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ── NAV SCROLL EFFECT ──
  var nav = document.querySelector('nav');
  if (nav) {
    window.addEventListener('scroll', function() {
      nav.style.background = window.scrollY > 40
        ? 'rgba(10,10,10,0.97)'
        : 'rgba(10,10,10,0.85)';
    }, { passive: true });
  }

  // ── HERO TITLE STAGGER ──
  var heroTitle = document.querySelector('.hero-title');
  if (heroTitle) {
    var lines = heroTitle.innerHTML.replace(/<br\/>/g,'<br>').split('<br>');
    heroTitle.innerHTML = lines.map(function(line, i) {
      return '<span style="display:block;opacity:0;transform:translateY(20px);transition:opacity 0.7s ease ' + (0.1+i*0.15) + 's,transform 0.7s cubic-bezier(0.16,1,0.3,1) ' + (0.1+i*0.15) + 's">' + line + '</span>';
    }).join('');
    setTimeout(function() {
      heroTitle.querySelectorAll('span').forEach(function(s) {
        s.style.opacity = '1';
        s.style.transform = 'translateY(0)';
      });
    }, 80);
  }

  // ── HERO STATS ENTRANCE ──
  document.querySelectorAll('.stat-pill').forEach(function(pill, i) {
    pill.style.opacity = '0';
    pill.style.transform = 'translateY(16px)';
    pill.style.transition = 'opacity 0.6s ease ' + (0.5 + i * 0.1) + 's, transform 0.6s cubic-bezier(0.16,1,0.3,1) ' + (0.5 + i * 0.1) + 's';
    setTimeout(function() {
      pill.style.opacity = '1';
      pill.style.transform = 'translateY(0)';
    }, 80);
  });

  // ── COUNTER ANIMATION ──
  function animateCounter(el, target, suffix, duration) {
    duration = duration || 1400;
    var isDecimal = (target % 1 !== 0);
    var start = performance.now();
    function update(now) {
      var elapsed = now - start;
      var progress = Math.min(elapsed / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = eased * target;
      el.textContent = isDecimal ? current.toFixed(1) + suffix : Math.floor(current) + suffix;
      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = (isDecimal ? target.toFixed(1) : target) + suffix;
    }
    requestAnimationFrame(update);
  }

  // ── COUNTER SETUP ──
  function setupCounter(el) {
    var text = el.textContent.trim();
    var match = text.match(/^(\d+\.?\d*)(.*)/);
    if (match) {
      var num = parseFloat(match[1]);
      var suffix = match[2] || '';
      el.setAttribute('data-count', num);
      el.setAttribute('data-suffix', suffix);
      el.setAttribute('data-original', text);
      el.textContent = '0' + suffix;
      return true;
    }
    return false;
  }

  document.querySelectorAll('.stat-num, .big-stat, .ch-num').forEach(function(el) {
    setupCounter(el);
  });

  // ── SCROLL REVEAL ──
  // Use a very low threshold so mobile triggers easily
  var revealed = new Set();

  function doReveal(el, delay) {
    delay = delay || 0;
    setTimeout(function() {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
      el.style.willChange = 'auto';
      // Fire counter if present
      el.querySelectorAll('[data-count]').forEach(function(counter) {
        var t = parseFloat(counter.getAttribute('data-count'));
        var s = counter.getAttribute('data-suffix') || '';
        animateCounter(counter, t, s);
      });
      if (el.hasAttribute('data-count')) {
        var t = parseFloat(el.getAttribute('data-count'));
        var s = el.getAttribute('data-suffix') || '';
        animateCounter(el, t, s);
      }
    }, delay);
  }

  function prepReveal(el, delay, distance) {
    distance = distance || 24;
    el.style.opacity = '0';
    el.style.transform = 'translateY(' + distance + 'px)';
    el.style.transition = 'opacity 0.65s ease, transform 0.65s cubic-bezier(0.16,1,0.3,1)';
    el.style.willChange = 'opacity, transform';
    el._revealDelay = delay || 0;
  }

  var observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting && !revealed.has(entry.target)) {
        revealed.add(entry.target);
        doReveal(entry.target, entry.target._revealDelay || 0);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05, rootMargin: '0px 0px -20px 0px' });

  function reg(el, delay, distance) {
    if (!el) return;
    prepReveal(el, delay, distance);
    observer.observe(el);
  }

  // Also reveal anything already in viewport on load
  function revealInViewport() {
    document.querySelectorAll('[style*="opacity: 0"]').forEach(function(el) {
      if (revealed.has(el)) return;
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        revealed.add(el);
        doReveal(el, el._revealDelay || 0);
        observer.unobserve(el);
      }
    });
  }

  // ── REGISTER ALL ELEMENTS ──

  // Section labels
  document.querySelectorAll('.section-label, .cta-label, .phase-num, .roadmap-phase').forEach(function(el) {
    reg(el, 0, 12);
  });

  // Headings
  document.querySelectorAll('section h2, .page-hero h1, .ceo-section-header h2, .architect-text h2').forEach(function(el) {
    reg(el, 60, 20);
  });

  // Subtext
  document.querySelectorAll('.section-sub, .pos-quote, .free-resources-header p, .apply-header p, .cta-sub, .hero-sub').forEach(function(el) {
    reg(el, 100, 16);
  });

  // Stagger grids
  function stagger(selector, step) {
    step = step || 80;
    document.querySelectorAll(selector).forEach(function(el, i) {
      reg(el, i * step, 22);
    });
  }

  stagger('.proof-card', 80);
  stagger('.pos-card', 60);
  stagger('.roadmap-item', 70);
  stagger('.value-item', 70);
  stagger('.feature-card', 80);
  stagger('.success-card', 80);
  stagger('.insight-card', 90);
  stagger('.prog-main-card', 90);
  stagger('.prog-secondary-card', 100);

  // Phases
  var pi = 0;
  document.querySelectorAll('.phase').forEach(function(el) {
    if (el.classList.contains('phase-divider')) return;
    reg(el, pi * 110, 20);
    pi++;
  });

  // FAQ
  document.querySelectorAll('.faq-item').forEach(function(el, i) {
    reg(el, i * 35, 10);
  });

  // Singles
  reg(document.querySelector('.cta-inner'), 0, 22);
  reg(document.querySelector('.ceo-block'), 0, 28);
  reg(document.querySelector('.architect-inner'), 0, 18);
  reg(document.querySelector('.apply-form-wrap'), 0, 24);

  document.querySelectorAll('.resources-card').forEach(function(el, i) {
    reg(el, i * 90, 18);
  });

  document.querySelectorAll('.ch-stat').forEach(function(el, i) {
    reg(el, i * 70, 14);
  });

  // Reveal anything already visible
  setTimeout(revealInViewport, 200);
  window.addEventListener('scroll', revealInViewport, { passive: true, once: true });

  // ── HOVER LIFTS ──
  var liftSelectors = '.roadmap-item, .value-item, .feature-card, .success-card, .proof-card, .prog-main-card, .prog-secondary-card, .phase:not(.phase-divider)';
  document.querySelectorAll(liftSelectors).forEach(function(card) {
    card.addEventListener('mouseenter', function() { card.style.transform = 'translateY(-4px)'; });
    card.addEventListener('mouseleave', function() { card.style.transform = 'translateY(0)'; });
  });

  // Pos icon pulse
  document.querySelectorAll('.pos-card').forEach(function(card) {
    var icon = card.querySelector('.pos-icon');
    if (!icon) return;
    icon.style.transition = 'transform 0.3s cubic-bezier(0.16,1,0.3,1)';
    card.addEventListener('mouseenter', function() { icon.style.transform = 'scale(1.2)'; });
    card.addEventListener('mouseleave', function() { icon.style.transform = 'scale(1)'; });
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

  // ── RADIO SELECTION ──
  document.querySelectorAll('.radio-option').forEach(function(opt) {
    opt.addEventListener('click', function() {
      document.querySelectorAll('.radio-option').forEach(function(o) { o.classList.remove('selected'); });
      opt.classList.add('selected');
      var radio = opt.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;
    });
  });

  // ── FILE UPLOAD ──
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

  // ── INJECT CSS ──
  var style = document.createElement('style');
  style.textContent = [
    '.faq-q span { transition: transform 0.3s cubic-bezier(0.16,1,0.3,1); display: inline-block; }',
    '.faq-item.open .faq-q span { transform: rotate(45deg); }',
    '.faq-item.open .faq-q { color: var(--white); }',
    '.btn-primary:active { transform: scale(0.97) !important; transition: transform 0.1s !important; }',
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
