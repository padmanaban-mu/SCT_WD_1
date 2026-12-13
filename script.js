/**
 * AUREL Creative Technology Studio — Interactive Behaviors
 * Pure Vanilla JavaScript (no external dependencies).
 */

document.addEventListener('DOMContentLoaded', () => {
  initResponsiveNavbar();
  initScrollHeader();
  initScrollspy();
  initTabGroup('.folio-tabs', '.hero-folio');
  initTabGroup('.stage-list', '.approach-layout');
  initInquiryIntentLinks();
  initScrollRevealFallback();
  initContactFormValidation();
  initInfoDialogs();
  setCurrentYear();
});

/* --------------------------------------------------------------------------
   1. Responsive Navigation (Single <nav> + Native Popover + ResizeObserver)
   -------------------------------------------------------------------------- */
function initResponsiveNavbar() {
  const header = document.getElementById('site-header');
  const inner = header?.querySelector('.header-inner');
  const menuBtn = header?.querySelector('.menu-button');
  const menu = document.getElementById('site-menu');
  if (!header || !inner || !menuBtn || !menu) return;

  const supportsNativePopover = Object.hasOwn(HTMLElement.prototype, 'popover');
  let lastCollapsedWidth = 0;

  const isMenuOpen = () =>
    supportsNativePopover
      ? menu.matches(':popover-open')
      : menu.classList.contains(':popover-open');

  const closeMenu = () => {
    if (!isMenuOpen()) return;
    if (supportsNativePopover) {
      menu.hidePopover();
    } else {
      menu.classList.remove(':popover-open');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  };

  // Measure whether the inline navigation fits inside .header-inner without overflow
  const updateNavLayout = () => {
    const currentWidth = header.getBoundingClientRect().width;
    const isCurrentlyWide = header.classList.contains('is-wide');

    // Avoid layout thrashing while shrinking in collapsed mode
    if (!isCurrentlyWide && currentWidth <= lastCollapsedWidth && lastCollapsedWidth !== 0) {
      return;
    }

    const wasOpen = !isCurrentlyWide && isMenuOpen();

    // Temporarily disable transitions during measurement to prevent flicker
    header.classList.add('is-measuring', 'is-wide');
    const fitsInline = inner.scrollWidth <= inner.clientWidth + 1;

    if (fitsInline) {
      menu.removeAttribute('popover');
      menu.classList.remove(':popover-open');
      menuBtn.setAttribute('aria-expanded', 'false');
      lastCollapsedWidth = 0;
    } else {
      header.classList.remove('is-wide');
      menu.setAttribute('popover', 'auto');
      lastCollapsedWidth = currentWidth;
      if (wasOpen) {
        if (supportsNativePopover) menu.showPopover();
        else menu.classList.add(':popover-open');
      }
    }

    requestAnimationFrame(() => {
      header.classList.remove('is-measuring');
    });
  };

  // Sync aria-expanded when native popover toggles
  if (supportsNativePopover) {
    menu.addEventListener('toggle', (event) => {
      menuBtn.setAttribute('aria-expanded', String(event.newState === 'open'));
    });
  } else {
    // Lightweight fallback when Popover API is unavailable
    menuBtn.addEventListener('click', () => {
      const nextOpen = !menu.classList.contains(':popover-open');
      menu.classList.toggle(':popover-open', nextOpen);
      menuBtn.setAttribute('aria-expanded', String(nextOpen));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isMenuOpen()) {
        closeMenu();
        menuBtn.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (isMenuOpen() && !menu.contains(event.target) && !menuBtn.contains(event.target)) {
        closeMenu();
      }
    });
  }

  // Close mobile popover when a navigation link is clicked
  menu.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (link && !header.classList.contains('is-wide')) {
      closeMenu();
    }
  });

  // Re-evaluate layout on container resize or font/content width changes
  const observer = new ResizeObserver(() => updateNavLayout());
  observer.observe(header);
  observer.observe(menu);
  updateNavLayout();
}

/* --------------------------------------------------------------------------
   2. Scroll-Reactive Fixed Header Styling
   -------------------------------------------------------------------------- */
function initScrollHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;

  const SCROLL_THRESHOLD = 24;

  const syncScrollState = () => {
    header.classList.toggle('is-scrolled', window.scrollY > SCROLL_THRESHOLD);
  };

  window.addEventListener('scroll', syncScrollState, { passive: true });
  syncScrollState();
}

/* --------------------------------------------------------------------------
   3. Scrollspy Active Navigation Tracking
   -------------------------------------------------------------------------- */
function initScrollspy() {
  const navLinks = Array.from(document.querySelectorAll('#site-menu .nav-link[href^="#"]'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (!navLinks.length || !sections.length) return;

  const setActiveLink = (activeId) => {
    navLinks.forEach((link) => {
      const isActive = Boolean(activeId) && link.getAttribute('href') === `#${activeId}`;
      link.classList.toggle('target-current', isActive);
      link.setAttribute('aria-current', isActive ? 'true' : 'false');
    });
  };

  // Track visible sections (including #hero so returning to top clears section highlight)
  const heroSection = document.getElementById('hero');
  const observedTargets = heroSection ? [heroSection, ...sections] : sections;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveLink(entry.target.id === 'hero' ? '' : entry.target.id);
        }
      });
    },
    { rootMargin: '-40% 0px -50% 0px', threshold: 0 }
  );

  observedTargets.forEach((section) => observer.observe(section));

  if (CSS.supports('scroll-target-group: auto')) {
    document.addEventListener('scrollend', () => {
      const currentLink = document.querySelector('#site-menu .nav-link:target-current');
      const targetId = currentLink?.getAttribute('href')?.slice(1);
      if (targetId) setActiveLink(targetId);
    });
  }

  // Immediate feedback when user clicks a navigation link
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const id = link.getAttribute('href')?.slice(1);
      if (id) setActiveLink(id);
    });
  });
}

/* --------------------------------------------------------------------------
   4. Accessible WAI-ARIA Tab Groups (Console & Overview Architecture)
   -------------------------------------------------------------------------- */
function initTabGroup(tablistSelector, containerSelector) {
  const tablist = document.querySelector(tablistSelector);
  const container = document.querySelector(containerSelector);
  if (!tablist || !container) return;

  const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
  if (!tabs.length) return;

  const activateTab = (nextTab, shouldFocus = false) => {
    tabs.forEach((tab) => {
      const selected = tab === nextTab;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;

      const panelId = tab.getAttribute('aria-controls');
      const panel = panelId ? container.querySelector(`#${panelId}`) : null;
      if (panel) panel.hidden = !selected;
    });

    if (shouldFocus) nextTab.focus();
  };

  tabs.forEach((tab, index) => {
    tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1;

    tab.addEventListener('click', () => activateTab(tab));

    tab.addEventListener('keydown', (event) => {
      let nextIndex = null;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        nextIndex = (index + 1) % tabs.length;
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        nextIndex = (index - 1 + tabs.length) % tabs.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = tabs.length - 1;
      }

      if (nextIndex !== null) {
        event.preventDefault();
        activateTab(tabs[nextIndex], true);
      }
    });
  });
}

/* --------------------------------------------------------------------------
   5. Inquiry Intent Pre-selection
   -------------------------------------------------------------------------- */
function initInquiryIntentLinks() {
  const intentLinks = document.querySelectorAll('a[data-intent]');
  const inquirySelect = document.getElementById('inquiry-type');
  const nameInput = document.getElementById('full-name');
  if (!intentLinks.length || !inquirySelect) return;

  intentLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const intent = link.getAttribute('data-intent');
      if (intent && inquirySelect.querySelector(`option[value="${intent}"]`)) {
        inquirySelect.value = intent;
      }
      if (nameInput) {
        setTimeout(() => nameInput.focus({ preventScroll: true }), 450);
      }
    });
  });
}

/* --------------------------------------------------------------------------
   6. Scroll Entry Reveal Fallback (when CSS view() timeline is unsupported)
   -------------------------------------------------------------------------- */
function initScrollRevealFallback() {
  const supportsViewTimeline = CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (supportsViewTimeline || prefersReducedMotion) return;

  const targets = document.querySelectorAll('.reveal-on-scroll');
  if (!targets.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  targets.forEach((el) => {
    el.classList.add('is-pending');
    observer.observe(el);
  });
}

/* --------------------------------------------------------------------------
   7. Accessible Post-Interaction Contact Form Validation
   -------------------------------------------------------------------------- */
function initContactFormValidation() {
  const form = document.getElementById('contact-form');
  const statusBox = document.getElementById('form-status');
  if (!form || !statusBox) return;

  const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
  const fields = Array.from(form.querySelectorAll('input, select, textarea'));
  const dirtyState = new WeakMap();
  const announced = new WeakSet();

  // Single polite live region so screen readers hear blur errors cleanly
  const announcer = document.createElement('div');
  announcer.setAttribute('aria-live', 'polite');
  announcer.className = 'visually-hidden';
  document.body.append(announcer);

  let announceTimer;

  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const announceFieldError = (el) => {
    const errorEl = document.getElementById(el.dataset.error || '');
    if (!errorEl) return;
    const labelText = el.labels?.[0]?.textContent?.replace('*', '').trim() || '';
    const msgText = errorEl.textContent?.replace('!', '').trim() || '';

    clearTimeout(announceTimer);
    announcer.textContent = '';
    announceTimer = setTimeout(() => {
      announcer.textContent = labelText ? `${labelText}: ${msgText}` : msgText;
    }, 350);
  };

  const syncFieldState = (el, shouldAnnounce = false, forceValidate = false) => {
    const isInvalid = (supportsUserInvalid && !forceValidate)
      ? el.matches(':user-invalid')
      : !el.validity.valid;

    if (!supportsUserInvalid || forceValidate) {
      el.classList.toggle('user-invalid-fallback', isInvalid);
      el.classList.toggle('user-valid-fallback', !isInvalid);
    } else if (!isInvalid) {
      el.classList.remove('user-invalid-fallback');
    }

    el.setAttribute('aria-invalid', isInvalid ? 'true' : 'false');
    linkError(el, isInvalid);

    if (isInvalid && shouldAnnounce && !announced.has(el)) {
      announceFieldError(el);
      announced.add(el);
    } else if (!isInvalid) {
      announced.delete(el);
    }
  };

  // Start every field with aria-invalid="false"
  fields.forEach((field) => field.setAttribute('aria-invalid', 'false'));

  form.addEventListener(
    'blur',
    (event) => {
      const el = event.target;
      if (!fields.includes(el)) return;
      const state = dirtyState.get(el) || { interacted: false, blurred: false };
      state.blurred = true;
      dirtyState.set(el, state);
      if (supportsUserInvalid || state.interacted) {
        syncFieldState(el, true);
      }
    },
    true
  );

  form.addEventListener('input', (event) => {
    const el = event.target;
    if (!fields.includes(el)) return;
    const state = dirtyState.get(el) || { interacted: false, blurred: false };
    state.interacted = true;
    dirtyState.set(el, state);

    // Clear error promptly while typing once resolved
    if (el.getAttribute('aria-invalid') === 'true' || state.blurred) {
      syncFieldState(el, false, el.classList.contains('user-invalid-fallback'));
    }
  });

  form.addEventListener('change', (event) => {
    const el = event.target;
    if (!fields.includes(el)) return;
    syncFieldState(el, true);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    statusBox.hidden = true;

    let firstInvalid = null;
    fields.forEach((field) => {
      dirtyState.set(field, { interacted: true, blurred: true });
      const valid = field.checkValidity();
      if (!valid && !firstInvalid) firstInvalid = field;
      syncFieldState(field, false, true);
    });

    if (firstInvalid) {
      firstInvalid.focus();
      announceFieldError(firstInvalid);
      return;
    }

    const formData = new FormData(form);
    const requesterName = String(formData.get('fullName') || 'there').trim();
    const inquiryOption = form.querySelector('#inquiry-type option:checked')?.textContent || 'project';

    statusBox.textContent = `Thank you, ${requesterName}. Your "${inquiryOption}" note has been received—our studio directors will respond within two business days.`;
    statusBox.hidden = false;

    form.reset();
    fields.forEach((field) => {
      dirtyState.delete(field);
      announced.delete(field);
      field.classList.remove('user-invalid-fallback', 'user-valid-fallback');
      field.setAttribute('aria-invalid', 'false');
      linkError(field, false);
    });
  });
}

/* --------------------------------------------------------------------------
   8. Footer Info Dialogs & Copyright Year
   -------------------------------------------------------------------------- */
function initInfoDialogs() {
  const triggers = document.querySelectorAll('[data-dialog]');
  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const dialogId = trigger.getAttribute('data-dialog');
      const dialog = dialogId ? document.getElementById(dialogId) : null;
      if (dialog && typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
    });
  });

  document.querySelectorAll('.info-dialog').forEach((dialog) => {
    const closeBtn = dialog.querySelector('[data-close-dialog]');
    closeBtn?.addEventListener('click', () => dialog.close());

    // Backdrop click close fallback for browsers without closedby="any"
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
  });
}

function setCurrentYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}
