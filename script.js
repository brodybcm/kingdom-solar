// Kingdom Solar, LLC — Interactive Site Logic

document.addEventListener('DOMContentLoaded', () => {
  // 1. Dynamic Footer Year
  const currentYearEl = document.getElementById('currentYear');
  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Sticky Header Shadow
  const siteHeader = document.getElementById('siteHeader');
  const updateHeaderShadow = () => {
    if (!siteHeader) return;
    siteHeader.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  window.addEventListener('scroll', updateHeaderShadow, { passive: true });
  updateHeaderShadow();

  // 3. Mobile Navigation Drawer & Dropdown Submenus
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mainNav = document.getElementById('mainNav');
  const subItems = Array.from(document.querySelectorAll('.has-sub'));

  function closeAllSubmenus(exceptItem = null) {
    subItems.forEach((item) => {
      if (item === exceptItem) return;
      item.classList.remove('open');
      const toggle = item.querySelector('.sub-toggle');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    });
  }

  function closeMobileMenu(restoreFocus = false) {
    if (!mobileMenuBtn || !mainNav) return;
    mainNav.classList.remove('open');
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
    closeAllSubmenus();
    if (restoreFocus) mobileMenuBtn.focus();
  }

  subItems.forEach((item) => {
    const toggle = item.querySelector('.sub-toggle');
    if (!toggle) return;

    toggle.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const willOpen = !item.classList.contains('open');
      closeAllSubmenus(willOpen ? item : null);
      item.classList.toggle('open', willOpen);
      toggle.setAttribute('aria-expanded', String(willOpen));
    });

    item.addEventListener('focusout', () => {
      setTimeout(() => {
        if (!item.contains(document.activeElement) && item.classList.contains('open')) {
          item.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
        }
      }, 0);
    });
  });

  document.addEventListener('click', (e) => {
    if (mainNav && !mainNav.contains(e.target)) {
      closeAllSubmenus();
    }
  });

  if (mobileMenuBtn && mainNav) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('open');
      mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
      if (!isOpen) closeAllSubmenus();
    });

    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => closeMobileMenu(false));
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const openSub = subItems.find((item) => item.classList.contains('open'));
    if (openSub) {
      e.preventDefault();
      const toggle = openSub.querySelector('.sub-toggle');
      closeAllSubmenus();
      toggle?.focus();
      return;
    }
    if (mainNav && mainNav.classList.contains('open')) {
      e.preventDefault();
      closeMobileMenu(true);
    }
  });

  // 4. Preselect Service on Load (from body[data-preselect] or ?service=...)
  const serviceSelect = document.getElementById('service');
  const firstNameInput = document.getElementById('firstName');
  if (serviceSelect) {
    const queryService = new URLSearchParams(window.location.search).get('service');
    const desiredService = queryService || document.body.dataset.preselect || '';
    if (desiredService) {
      const matchingOption = Array.from(serviceSelect.options).find(
        (opt) => opt.value.toLowerCase() === desiredService.trim().toLowerCase()
      );
      if (matchingOption) {
        serviceSelect.value = matchingOption.value;
      }
    }
  }

  // 5. Accessible Why Solar Tablist
  const tabBtns = Array.from(document.querySelectorAll('.tab-btn'));
  const tabPanels = Array.from(document.querySelectorAll('.tab-content'));

  function activateTab(tab, moveFocus = false) {
    tabBtns.forEach((btn) => {
      const isTarget = btn === tab;
      btn.setAttribute('aria-selected', String(isTarget));
      btn.setAttribute('tabindex', isTarget ? '0' : '-1');
    });

    const targetPanelId = tab.getAttribute('aria-controls');
    tabPanels.forEach((panel) => {
      panel.hidden = panel.id !== targetPanelId;
    });

    if (moveFocus) tab.focus();
  }

  tabBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => activateTab(btn, false));
    btn.addEventListener('keydown', (e) => {
      let nextIdx = null;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabBtns.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabBtns.length) % tabBtns.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = tabBtns.length - 1;

      if (nextIdx !== null) {
        e.preventDefault();
        activateTab(tabBtns[nextIdx], true);
      }
    });
  });

  // 6. Quick Bill & System-Size Estimator
  const estBill = document.getElementById('estBill');
  const estRate = document.getElementById('estRate');
  const estKwhOut = document.getElementById('estKwhOut');
  const estKwOut = document.getElementById('estKwOut');
  const sendEstimateBtn = document.getElementById('sendEstimateBtn');
  const messageTextarea = document.getElementById('message');

  function computeEstimate() {
    const bill = Math.max(0, Number(estBill?.value) || 0);
    const rate = Math.max(0.01, Number(estRate?.value) || 0.13);
    const kwh = bill / rate;
    const kw = kwh / (30 * 4.8 * 0.8);
    return { bill, rate, kwh, kw };
  }

  function renderEstimate() {
    const { kwh, kw } = computeEstimate();
    if (estKwhOut) {
      estKwhOut.textContent = `${Math.round(kwh).toLocaleString('en-US')} kWh/mo`;
    }
    if (estKwOut) {
      estKwOut.textContent = `${kw.toFixed(1)} kW`;
    }
  }

  if (estBill) estBill.addEventListener('input', renderEstimate);
  if (estRate) estRate.addEventListener('input', renderEstimate);
  if (estBill || estRate) renderEstimate();

  function getScrollBehavior() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  }

  // 7. Gallery Lightbox with Focus Trap & Keyboard Navigation
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  let activeGalleryIdx = 0;
  let lastTriggerEl = null;

  function showGallerySlide(index) {
    if (!galleryItems.length) return;
    activeGalleryIdx = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[activeGalleryIdx];
    const img = item.querySelector('img');
    const caption = item.querySelector('.gallery-caption');
    if (lightboxImg && img) {
      lightboxImg.src = img.getAttribute('src') || '';
      lightboxImg.alt = img.getAttribute('alt') || '';
    }
    if (lightboxCaption && caption) {
      lightboxCaption.textContent = caption.textContent || '';
    }
    if (lightboxCounter) {
      lightboxCounter.textContent = `${activeGalleryIdx + 1} / ${galleryItems.length}`;
    }
  }

  function openLightbox(index, triggerEl) {
    if (!lightbox) return;
    lastTriggerEl = triggerEl || document.activeElement;
    showGallerySlide(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightboxClose?.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
      lastTriggerEl = null;
    }
  }

  galleryItems.forEach((btn, index) => {
    btn.addEventListener('click', () => openLightbox(index, btn));
  });

  if (lightbox) {
    lightbox.querySelectorAll('[data-close-lightbox]').forEach((el) => {
      el.addEventListener('click', closeLightbox);
    });
  }
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', () => showGallerySlide(activeGalleryIdx - 1));
  if (lightboxNext) lightboxNext.addEventListener('click', () => showGallerySlide(activeGalleryIdx + 1));

  document.addEventListener('keydown', (e) => {
    if (!lightbox || lightbox.hidden) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      closeLightbox();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      showGallerySlide(activeGalleryIdx - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      showGallerySlide(activeGalleryIdx + 1);
    } else if (e.key === 'Tab') {
      const focusables = [lightboxClose, lightboxPrev, lightboxNext].filter(Boolean);
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // 8. Contact Form Validation & Demo Mailto Summary
  const estimateForm = document.getElementById('estimateForm');
  const formSuccess = document.getElementById('formSuccess');
  const formSummaryText = document.getElementById('formSummaryText');
  const mailtoSubmitLink = document.getElementById('mailtoSubmitLink');
  const copyFormBtn = document.getElementById('copyFormBtn');
  const resetFormBtn = document.getElementById('resetFormBtn');

  if (sendEstimateBtn) {
    sendEstimateBtn.addEventListener('click', () => {
      const { bill, rate, kwh, kw } = computeEstimate();
      const note = [
        `Rough Estimator Input (verify with free on-site quote):`,
        `- Monthly Electric Bill: $${bill.toFixed(0)}`,
        `- Utility Rate: $${rate.toFixed(2)}/kWh`,
        `- Approx. Usage: ${Math.round(kwh).toLocaleString('en-US')} kWh/mo`,
        `- Rough System Size: ${kw.toFixed(1)} kW`
      ].join('\n');

      if (messageTextarea) {
        messageTextarea.value = note;
      }
      if (formSuccess && !formSuccess.hidden) {
        formSuccess.hidden = true;
        if (estimateForm) estimateForm.hidden = false;
      }
      document.getElementById('estimate')?.scrollIntoView({ behavior: getScrollBehavior() });
      firstNameInput?.focus();
    });
  }

  const requiredFields = [
    {
      el: document.getElementById('firstName'),
      errId: 'firstNameError',
      validate: (v) => (v.trim().length > 0 ? '' : 'Please enter your first name.')
    },
    {
      el: document.getElementById('lastName'),
      errId: 'lastNameError',
      validate: (v) => (v.trim().length > 0 ? '' : 'Please enter your last name.')
    },
    {
      el: document.getElementById('email'),
      errId: 'emailError',
      validate: (v) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Please enter a valid email address.'
    },
    {
      el: document.getElementById('phone'),
      errId: 'phoneError',
      validate: (v) =>
        v.replace(/\D/g, '').length >= 10 ? '' : 'Please enter a 10-digit phone number.'
    },
    {
      el: document.getElementById('zip'),
      errId: 'zipError',
      validate: (v) =>
        /^\d{5}(-\d{4})?$/.test(v.trim()) ? '' : 'Please enter a valid 5-digit ZIP code.'
    },
    {
      el: document.getElementById('service'),
      errId: 'serviceError',
      validate: (v) => (v.trim().length > 0 ? '' : 'Please choose a service.')
    }
  ];

  function setFieldError(el, errId, msg) {
    const errEl = document.getElementById(errId);
    if (msg) {
      el.setAttribute('aria-invalid', 'true');
      if (errEl) errEl.textContent = msg;
    } else {
      el.removeAttribute('aria-invalid');
      if (errEl) errEl.textContent = '';
    }
  }

  requiredFields.forEach(({ el, errId, validate }) => {
    if (!el) return;
    const eventName = el.tagName === 'SELECT' ? 'change' : 'input';
    el.addEventListener(eventName, () => {
      if (el.getAttribute('aria-invalid') === 'true') {
        setFieldError(el, errId, validate(el.value));
      }
    });
  });

  if (estimateForm) {
    estimateForm.addEventListener('submit', (e) => {
      e.preventDefault();

      let firstInvalid = null;
      requiredFields.forEach(({ el, errId, validate }) => {
        if (!el) return;
        const msg = validate(el.value);
        setFieldError(el, errId, msg);
        if (msg && !firstInvalid) firstInvalid = el;
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const firstName = document.getElementById('firstName').value.trim();
      const lastName = document.getElementById('lastName').value.trim();
      const email = document.getElementById('email').value.trim();
      const phone = document.getElementById('phone').value.trim();
      const zip = document.getElementById('zip').value.trim();
      const service = document.getElementById('service').value;
      const message = document.getElementById('message')?.value.trim() || 'Please contact me to schedule a free estimate.';

      const summary = [
        `KINGDOM SOLAR, LLC — ESTIMATE REQUEST`,
        `Name: ${firstName} ${lastName}`,
        `Email: ${email}`,
        `Phone: ${phone}`,
        `ZIP Code: ${zip}`,
        `Service: ${service}`,
        ``,
        `Message:`,
        message
      ].join('\n');

      if (formSummaryText) formSummaryText.textContent = summary;
      if (mailtoSubmitLink) {
        const subject = encodeURIComponent(`Free Estimate Request: ${service} (${zip}) - ${firstName} ${lastName}`);
        const body = encodeURIComponent(summary);
        mailtoSubmitLink.href = `mailto:info@kingdom-solar.com?subject=${subject}&body=${body}`;
      }

      estimateForm.hidden = true;
      if (formSuccess) {
        formSuccess.hidden = false;
        formSuccess.focus();
      }
    });
  }

  if (copyFormBtn) {
    copyFormBtn.addEventListener('click', async () => {
      const text = formSummaryText?.textContent || '';
      try {
        await navigator.clipboard.writeText(text);
        copyFormBtn.textContent = 'Copied';
        setTimeout(() => {
          copyFormBtn.textContent = 'Copy Details';
        }, 2000);
      } catch {
        copyFormBtn.textContent = 'Select text above to copy';
      }
    });
  }

  if (resetFormBtn) {
    resetFormBtn.addEventListener('click', () => {
      if (formSuccess) formSuccess.hidden = true;
      if (estimateForm) estimateForm.hidden = false;
      firstNameInput?.focus();
    });
  }
});
