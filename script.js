/**
 * ELEVATE STRENGTH - INTERACTION CONTROLLER
 * Handles navigation scroll shadow, mobile menu toggle, smooth scroll offsets,
 * service selection integration, and accessible modal dialogs.
 */

document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initMobileMenu();
  initSmoothScroll();
  initServiceSelect();
  initPrivacyModal();
});

/**
 * 1. Sticky Header Shadow
 * Adds a subtle shadow to the navigation bar when the user scrolls down.
 */
function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const toggleHeaderShadow = () => {
    if (window.scrollY > 10) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', toggleHeaderShadow);
  toggleHeaderShadow(); // Check on init
}

/**
 * 2. Accessible Mobile Navigation
 * Toggles the drawer menu, overlays, and manages ARIA attributes for screen readers.
 */
function initMobileMenu() {
  const toggleBtn = document.querySelector('.menu-toggle');
  const mobileNav = document.querySelector('.mobile-nav');
  const overlay = document.querySelector('.nav-overlay');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link, .mobile-nav-cta');

  if (!toggleBtn || !mobileNav || !overlay) return;

  const toggleMenu = (forceClose = false) => {
    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    const shouldExpand = forceClose ? false : !isExpanded;

    toggleBtn.setAttribute('aria-expanded', shouldExpand);
    mobileNav.classList.toggle('active', shouldExpand);
    overlay.classList.toggle('active', shouldExpand);

    // Toggle scroll locking on body
    document.body.style.overflow = shouldExpand ? 'hidden' : '';
  };

  toggleBtn.addEventListener('click', () => toggleMenu());
  overlay.addEventListener('click', () => toggleMenu(true));

  // Close when nav links are clicked
  mobileLinks.forEach(link => {
    link.addEventListener('click', () => toggleMenu(true));
  });

  // Handle ESC key to close mobile menu
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileNav.classList.contains('active')) {
      toggleMenu(true);
      toggleBtn.focus();
    }
  });
}

/**
 * 3. Smooth Scroll Offset
 * Adjusts scrolling destination to account for the height of the sticky navigation.
 */
function initSmoothScroll() {
  const headerHeight = 70; // Matches CSS height of .nav-container
  const links = document.querySelectorAll('a[href^="#"]:not([href="#"])');

  links.forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId.startsWith('#modal-')) return; // Let modal handle modal links

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();

      const elementPosition = targetEl.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerHeight;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });

      // Update URL hash without jumping
      history.pushState(null, null, targetId);
    });
  });
}

/**
 * 4. Interactive Service Booking Integrator
 * Highlights selected services in the booking section when "Book Session" cards are clicked.
 */
function initServiceSelect() {
  const serviceCtaButtons = document.querySelectorAll('.service-card .btn');
  const bookingHeadline = document.querySelector('.booking-title');
  const schedulerMainBtn = document.querySelector('.booking-options .btn-primary');

  if (!serviceCtaButtons.length || !bookingHeadline || !schedulerMainBtn) return;

  serviceCtaButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      // If navigating internally to booking section
      if (btn.getAttribute('href') === '#booking') {
        const serviceName = btn.closest('.service-card').querySelector('.service-card-title').innerText;
        
        // Dynamically update booking headline to show user context
        bookingHeadline.innerHTML = `Let's Schedule Your <span class="logo-accent">${serviceName}</span>`;
        
        // Enhance main scheduling CTA link/label to reflect selection
        schedulerMainBtn.textContent = `Schedule ${serviceName}`;
        
        // Update destination URL if needed (e.g. pre-select package on Calendly/Cal.com)
        // Let's simulate this by appending a query param or metadata
        if (serviceName.includes('Semi-Private')) {
          schedulerMainBtn.setAttribute('href', 'https://calendly.com/placeholder-elevate/semi-private');
        } else {
          schedulerMainBtn.setAttribute('href', 'https://calendly.com/placeholder-elevate/consultation');
        }
      }
    });
  });
}

/**
 * 5. Accessible Privacy Policy Modal
 * Standard dialog behavior managing keyboard focus trap, aria attributes, and overlay closures.
 */
function initPrivacyModal() {
  const modalTrigger = document.querySelector('.js-modal-trigger');
  const modalOverlay = document.querySelector('.modal-overlay');
  const closeBtn = document.querySelector('.modal-close');
  
  if (!modalTrigger || !modalOverlay || !closeBtn) return;

  let lastActiveElement = null;

  const openModal = (e) => {
    e.preventDefault();
    lastActiveElement = document.activeElement;
    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
    
    // Add accessibility listener for focus trap
    document.addEventListener('keydown', trapFocus);
  };

  const closeModal = () => {
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', trapFocus);
    
    if (lastActiveElement) {
      lastActiveElement.focus();
    }
  };

  const trapFocus = (e) => {
    if (e.key === 'Tab') {
      const focusableEls = modalOverlay.querySelectorAll('button, [href], input, select, textarea, [tabindex="0"]');
      const firstFocusable = focusableEls[0];
      const lastFocusable = focusableEls[focusableEls.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === firstFocusable) {
          lastFocusable.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === lastFocusable) {
          firstFocusable.focus();
          e.preventDefault();
        }
      }
    } else if (e.key === 'Escape') {
      closeModal();
    }
  };

  modalTrigger.addEventListener('click', openModal);
  closeBtn.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });
}
