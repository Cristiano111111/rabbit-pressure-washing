/* Rabbit Pressure Washing - Main JS */

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initScrollReveal();
  initBeforeAfter();
  initContactForm();
  initMap();
  highlightCurrentPage();
});

/* Before / After hero slider */
function initBeforeAfter() {
  document.querySelectorAll('[data-ba]').forEach(slider => {
    const afterWrap = slider.querySelector('.ba-after-wrap');
    const handle = slider.querySelector('.ba-handle');
    const range = slider.querySelector('.ba-range');
    if (!afterWrap || !handle || !range) return;

    const setPosition = (pct) => {
      const p = Math.max(0, Math.min(100, pct));
      afterWrap.style.clipPath = `inset(0 ${100 - p}% 0 0)`;
      handle.style.left = `${p}%`;
    };

    // Range input handles clicks, drags, and keyboard automatically
    range.addEventListener('input', () => setPosition(parseFloat(range.value)));

    // Pointer drag for a natural "grab the divider" feel
    let dragging = false;
    const updateFromPointer = (clientX) => {
      const rect = slider.getBoundingClientRect();
      const pct = ((clientX - rect.left) / rect.width) * 100;
      range.value = Math.max(0, Math.min(100, pct));
      setPosition(pct);
    };

    slider.addEventListener('pointerdown', (e) => {
      dragging = true;
      slider.setPointerCapture(e.pointerId);
      updateFromPointer(e.clientX);
    });
    slider.addEventListener('pointermove', (e) => {
      if (dragging) updateFromPointer(e.clientX);
    });
    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      try { slider.releasePointerCapture(e.pointerId); } catch (_) {}
    };
    slider.addEventListener('pointerup', endDrag);
    slider.addEventListener('pointercancel', endDrag);

    setPosition(parseFloat(range.value));
  });
}

/* Mobile navigation toggle */
function initNav() {
  const toggle = document.querySelector('.mobile-toggle');
  const navLinks = document.querySelector('.nav-links');
  const navbar = document.querySelector('.navbar');

  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });

    // Close nav when clicking a link
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
      });
    });
  }

  // Navbar scroll effect
  if (navbar) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 20) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    });
  }
}

/* Scroll reveal animation */
function initScrollReveal() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('[data-reveal]').forEach(el => {
    observer.observe(el);
  });
}

/* Contact form handling */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const btn = form.querySelector('.form-submit');
    const originalText = btn.textContent;
    btn.textContent = 'Sending...';
    btn.disabled = true;

    // Send to API
    try {
      const formData = {
        name: form.querySelector('#name').value,
        email: form.querySelector('#email').value,
        phone: form.querySelector('#phone').value,
        service: form.querySelector('#service').value,
        message: form.querySelector('#message').value,
      };

      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send');
      }

      showToast('Message sent! We will get back to you shortly.');
      form.reset();
    } catch (err) {
      showToast('Something went wrong. Please call (301) 799-7475 or email jayrx16@gmail.com directly.');
      console.error('Form error:', err);
    } finally {
      btn.textContent = originalText;
      btn.disabled = false;
    }
  });
}

/* Toast notification */
function showToast(message) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add('show');
  });

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

/* Interactive Map (Leaflet) */
function initMap() {
  const mapEl = document.getElementById('service-map');
  if (!mapEl) return;

  // Check if Leaflet loaded
  if (typeof L === 'undefined') {
    console.warn('Leaflet not loaded');
    return;
  }

  const map = L.map('service-map').setView([39.18, -77.25], 11);

  L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 18,
  }).addTo(map);

  // Service area locations
  const locations = [
    { name: 'Clarksburg', lat: 39.2387, lng: -77.2794, primary: true },
    { name: 'Rockville', lat: 39.0840, lng: -77.1528, primary: true },
    { name: 'Gaithersburg', lat: 39.1434, lng: -77.2014 },
    { name: 'Germantown', lat: 39.1732, lng: -77.2717 },
    { name: 'Bethesda', lat: 38.9847, lng: -77.0947 },
    { name: 'Potomac', lat: 39.0182, lng: -77.2086 },
    { name: 'Damascus', lat: 39.2884, lng: -77.2039 },
    { name: 'Montgomery Village', lat: 39.1768, lng: -77.1953 },
    { name: 'Boyds', lat: 39.1837, lng: -77.3128 },
    { name: 'Darnestown', lat: 39.1034, lng: -77.2908 },
    { name: 'Poolesville', lat: 39.1459, lng: -77.4169 },
    { name: 'North Potomac', lat: 39.0972, lng: -77.2408 },
  ];

  const primaryIcon = L.divIcon({
    className: 'custom-marker primary',
    html: '<div style="background:#0ea5e9;width:16px;height:16px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(12,35,64,0.3);"></div>',
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });

  const secondaryIcon = L.divIcon({
    className: 'custom-marker secondary',
    html: '<div style="background:#0c2340;width:11px;height:11px;border-radius:50%;border:2px solid white;box-shadow:0 1px 5px rgba(12,35,64,0.25);"></div>',
    iconSize: [11, 11],
    iconAnchor: [5.5, 5.5],
  });

  locations.forEach(loc => {
    const marker = L.marker([loc.lat, loc.lng], {
      icon: loc.primary ? primaryIcon : secondaryIcon,
    }).addTo(map);

    marker.bindTooltip(loc.name, {
      permanent: loc.primary,
      direction: 'top',
      offset: [0, -8],
      className: 'map-tooltip',
    });
  });

  // Fit bounds to show all markers
  const bounds = L.latLngBounds(locations.map(l => [l.lat, l.lng]));
  map.fitBounds(bounds.pad(0.15));
}

/* Highlight current page in nav */
function highlightCurrentPage() {
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}
