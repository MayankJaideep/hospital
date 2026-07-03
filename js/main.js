/* ============================================================
   MAIN.JS — Shared nav/footer injection, scroll effects,
   WhatsApp button, back-to-top, toast, reveal animations
   ============================================================ */

// ── Constants ──
const DOCTOR = {
  name: 'Dr. Samarthana Vijaykumar',
  shortName: 'Dr. Samarthana',
  qualifications: 'MBBS, MD (Internal Medicine)',
  specialization: 'General Physician & Internal Medicine Specialist',
  experience: '12+ Years',
  phone: '+91 98765 43210',
  whatsapp: '919876543210',
  email: 'appointments@drsamarthana.com',
  address: 'Samarthana Clinic, #42, 3rd Cross, Koramangala 5th Block, Bangalore – 560 095',
  city: 'Bangalore, Karnataka',
  clinicName: 'Samarthana Clinic',
  mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3888.5978!2d77.6139!3d12.9352!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTLCsDU2JzA2LjciTiA3N8KwMzYnNTAuMSJF!5e0!3m2!1sen!2sin!4v1234567890',
  timing: {
    'Monday–Friday': '9:00 AM – 1:00 PM, 4:00 PM – 8:00 PM',
    'Saturday': '9:00 AM – 2:00 PM',
    'Sunday': 'Closed'
  }
};

const BASE_PATH = (() => {
  const path = window.location.pathname;
  if (path.includes('/admin/') || path.includes('/patient/')) return '../';
  return '';
})();

// ── Navigation HTML ──
function buildNav() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const isHeroPage = ['index.html', ''].includes(currentPage);
  const isInner = window.location.pathname.includes('/admin/') || window.location.pathname.includes('/patient/');

  const links = [
    { href: `${BASE_PATH}index.html`, label: 'Home' },
    { href: `${BASE_PATH}about.html`, label: 'About' },
    { href: `${BASE_PATH}services.html`, label: 'Services' },
    { href: `${BASE_PATH}testimonials.html`, label: 'Testimonials' },
    { href: `${BASE_PATH}blog.html`, label: 'Health Tips' },
    { href: `${BASE_PATH}contact.html`, label: 'Contact' },
  ];

  const patientUser = JSON.parse(localStorage.getItem('patientUser') || 'null');

  const navLinksHtml = links.map(l => {
    const active = window.location.href.includes(l.href.replace('../', '').replace('./', '')) ? 'active' : '';
    return `<a href="${l.href}" class="nav-link ${active}">${l.label}</a>`;
  }).join('');

  const userBtn = patientUser
    ? `<a href="${BASE_PATH}patient/dashboard.html" class="nav-user-btn" id="nav-dashboard-btn">
         <span>👤</span> ${patientUser.name.split(' ')[0]}
       </a>`
    : `<a href="${BASE_PATH}patient/login.html" class="nav-user-btn" id="nav-login-btn">
         <span>👤</span> Sign In
       </a>`;

  return `
    <nav class="navbar ${isHeroPage ? 'hero-nav' : 'solid'}" id="navbar" role="navigation" aria-label="Main navigation">
      <div class="navbar-inner">
        <a href="${BASE_PATH}index.html" class="navbar-logo" aria-label="${DOCTOR.clinicName} Home">
          <div class="logo-icon">✦</div>
          <div class="logo-text">
            <div class="logo-name">${DOCTOR.clinicName}</div>
            <div class="logo-title">${DOCTOR.specialization.split('&')[0].trim()}</div>
          </div>
        </a>
        <div class="navbar-links" role="menubar">
          ${navLinksHtml}
        </div>
        <div class="navbar-actions">
          ${userBtn}
          <a href="${BASE_PATH}book.html" class="btn btn-primary btn-sm hide-mobile" id="nav-book-btn">Book Appointment</a>
          <button class="hamburger" id="hamburger-btn" aria-label="Toggle menu" aria-expanded="false">
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>
    </nav>
    <div class="mobile-menu" id="mobile-menu" role="menu">
      ${links.map(l => `<a href="${l.href}" class="nav-link">${l.label}</a>`).join('')}
      <a href="${BASE_PATH}book.html" class="btn btn-primary btn-block mt-4">📅 Book Appointment</a>
    </div>`;
}

// ── Footer HTML ──
function buildFooter() {
  return `
    <footer class="footer" role="contentinfo">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <div class="navbar-logo" style="margin-bottom:var(--space-4)">
              <div class="logo-icon">✦</div>
              <div class="logo-text">
                <div class="logo-name">${DOCTOR.clinicName}</div>
                <div class="logo-title" style="color:rgba(255,255,255,0.5)">${DOCTOR.specialization}</div>
              </div>
            </div>
            <p>Providing compassionate, evidence-based healthcare to families across Bangalore. Your health and well-being is our priority.</p>
            <div class="footer-socials">
              <a class="social-btn" href="#" aria-label="Facebook">f</a>
              <a class="social-btn" href="#" aria-label="Instagram">in</a>
              <a class="social-btn" href="#" aria-label="Twitter">𝕏</a>
              <a class="social-btn" href="#" aria-label="YouTube">▶</a>
            </div>
          </div>
          <div>
            <h4>Quick Links</h4>
            <ul class="footer-links">
              <li><a href="${BASE_PATH}about.html">→ About Dr. Samarthana</a></li>
              <li><a href="${BASE_PATH}services.html">→ Services Offered</a></li>
              <li><a href="${BASE_PATH}book.html">→ Book Appointment</a></li>
              <li><a href="${BASE_PATH}testimonials.html">→ Patient Reviews</a></li>
              <li><a href="${BASE_PATH}blog.html">→ Health Tips</a></li>
              <li><a href="${BASE_PATH}faq.html">→ FAQ</a></li>
            </ul>
          </div>
          <div>
            <h4>Services</h4>
            <ul class="footer-links">
              <li><a href="${BASE_PATH}services.html">→ General Medicine</a></li>
              <li><a href="${BASE_PATH}services.html">→ Diabetes Management</a></li>
              <li><a href="${BASE_PATH}services.html">→ Hypertension Care</a></li>
              <li><a href="${BASE_PATH}services.html">→ Video Consultation</a></li>
              <li><a href="${BASE_PATH}services.html">→ Preventive Health</a></li>
              <li><a href="${BASE_PATH}services.html">→ Geriatric Care</a></li>
            </ul>
          </div>
          <div>
            <h4>Contact Us</h4>
            <ul class="footer-contact">
              <li>
                <span class="contact-icon">📍</span>
                <div>
                  <div>${DOCTOR.address}</div>
                </div>
              </li>
              <li>
                <span class="contact-icon">📞</span>
                <div><a href="tel:${DOCTOR.phone}">${DOCTOR.phone}</a></div>
              </li>
              <li>
                <span class="contact-icon">✉️</span>
                <div><a href="mailto:${DOCTOR.email}">${DOCTOR.email}</a></div>
              </li>
              <li>
                <span class="contact-icon">🕐</span>
                <div>Mon–Fri: 9AM–1PM, 4PM–8PM<br>Sat: 9AM–2PM | Sun: Closed</div>
              </li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <p>© ${new Date().getFullYear()} ${DOCTOR.clinicName}. All rights reserved.</p>
          <div class="footer-bottom-links">
            <a href="${BASE_PATH}privacy.html">Privacy Policy</a>
            <a href="${BASE_PATH}terms.html">Terms & Conditions</a>
            <a href="${BASE_PATH}contact.html">Contact</a>
          </div>
        </div>
      </div>
    </footer>`;
}

// ── WhatsApp & Back-to-top ──
function buildFloatingElements() {
  return `
    <a class="whatsapp-btn" href="https://wa.me/${DOCTOR.whatsapp}?text=Hello%20Dr.%20Samarthana%2C%20I%20would%20like%20to%20book%20an%20appointment." 
       target="_blank" rel="noopener" aria-label="Chat on WhatsApp" id="whatsapp-btn">
      <span class="tooltip">Chat with us</span>
      <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
      </svg>
    </a>
    <button class="back-to-top" id="back-to-top" aria-label="Back to top">↑</button>
    <div class="toast-container" id="toast-container"></div>`;
}

// ── Toast System ──
window.showToast = function(message, type = 'success', duration = 4000) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || icons.info}</span>
    <span>${message}</span>
    <button class="toast-close" onclick="this.parentElement.remove()">✕</button>`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(20px)'; setTimeout(() => toast.remove(), 300); }, duration);
};

// ── Scroll Reveal ──
function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

// ── Counter Animation ──
function animateCounters() {
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    let start = 0;
    const duration = 2000;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { start = target; clearInterval(timer); }
      el.textContent = prefix + Math.floor(start).toLocaleString() + suffix;
    }, 16);
  });
}

// ── Nav Scroll Effect ──
function initNavScroll() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  const isHeroNav = navbar.classList.contains('hero-nav');
  window.addEventListener('scroll', () => {
    if (isHeroNav) {
      if (window.scrollY > 60) { navbar.classList.add('scrolled'); navbar.classList.remove('hero-nav'); }
      else { navbar.classList.remove('scrolled'); navbar.classList.add('hero-nav'); }
    }
  }, { passive: true });
}

// ── Hamburger ──
function initHamburger() {
  const btn = document.getElementById('hamburger-btn');
  const menu = document.getElementById('mobile-menu');
  if (!btn || !menu) return;
  btn.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    btn.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });
  menu.querySelectorAll('.nav-link, .btn').forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.remove('open');
      btn.setAttribute('aria-expanded', false);
      document.body.style.overflow = '';
    });
  });
}

// ── Back To Top ──
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// ── Accordion ──
window.initAccordion = function(selector = '.accordion-item') {
  document.querySelectorAll(selector).forEach(item => {
    const header = item.querySelector('.accordion-header');
    if (!header) return;
    header.addEventListener('click', () => {
      const wasOpen = item.classList.contains('open');
      document.querySelectorAll(selector).forEach(i => i.classList.remove('open'));
      if (!wasOpen) item.classList.add('open');
    });
  });
};

// ── Tabs ──
window.initTabs = function() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const group = btn.closest('.tabs');
      const target = btn.dataset.tab;
      if (!target) return;
      group.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      const panel = document.getElementById(target);
      if (panel) panel.classList.add('active');
    });
  });
};

// ── Intersection Observer for counters ──
function initCounters() {
  const el = document.querySelector('[data-count]');
  if (!el) return;
  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      animateCounters();
      observer.disconnect();
    }
  }, { threshold: 0.3 });
  observer.observe(el);
}

// ── Utility: Generate Reference Number ──
window.generateRefNumber = function() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let ref = 'SV';
  for (let i = 0; i < 8; i++) ref += chars[Math.floor(Math.random() * chars.length)];
  return ref;
};

// ── Utility: Format Date ──
window.formatDate = function(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
};

// ── Utility: Get initials ──
window.getInitials = function(name) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
};

// ── Modal Control ──
window.openModal = function(id) {
  const overlay = document.getElementById(id);
  if (overlay) { overlay.classList.add('active'); document.body.style.overflow = 'hidden'; }
};
window.closeModal = function(id) {
  const overlay = document.getElementById(id);
  if (overlay) { overlay.classList.remove('active'); document.body.style.overflow = ''; }
};

// ── Seed Data Check ──
function seedDataIfNeeded() {
  if (localStorage.getItem('dataSeedV2')) return;

  // Seed mock appointments
  const appointments = [
    { id: 'SV-APT001', refNumber: 'SVABC12345', patientId: 'p1', patientName: 'Rajesh Kumar', service: 'General Consultation', type: 'clinic', date: '2026-07-10', time: '10:00 AM', status: 'confirmed', reason: 'Fever and cough for 3 days', createdAt: new Date().toISOString() },
    { id: 'SV-APT002', refNumber: 'SVXYZ67890', patientId: 'p2', patientName: 'Priya Sharma', service: 'Diabetes Management', type: 'video', date: '2026-07-11', time: '11:30 AM', status: 'confirmed', reason: 'Routine sugar check', createdAt: new Date().toISOString() },
    { id: 'SV-APT003', refNumber: 'SVLMN44321', patientId: 'p3', patientName: 'Suresh Rao', service: 'Hypertension Follow-up', type: 'clinic', date: '2026-07-08', time: '5:00 PM', status: 'completed', reason: 'BP monitoring', createdAt: new Date().toISOString() },
    { id: 'SV-APT004', refNumber: 'SVPQR99876', patientId: 'p4', patientName: 'Meena Nair', service: 'Thyroid Check', type: 'clinic', date: '2026-07-05', time: '9:30 AM', status: 'completed', reason: 'Thyroid levels', createdAt: new Date().toISOString() },
    { id: 'SV-APT005', refNumber: 'SVDEF55211', patientId: 'p5', patientName: 'Arun Menon', service: 'Video Consultation', type: 'video', date: '2026-07-15', time: '6:00 PM', status: 'pending', reason: 'Follow up on medication', createdAt: new Date().toISOString() },
  ];

  const patients = [
    { id: 'p1', name: 'Rajesh Kumar', email: 'rajesh@example.com', phone: '9876543001', dob: '1978-03-15', blood: 'O+', gender: 'Male', joined: '2025-01-10' },
    { id: 'p2', name: 'Priya Sharma', email: 'priya@example.com', phone: '9876543002', dob: '1985-07-22', blood: 'A+', gender: 'Female', joined: '2025-03-05' },
    { id: 'p3', name: 'Suresh Rao', email: 'suresh@example.com', phone: '9876543003', dob: '1960-11-08', blood: 'B+', gender: 'Male', joined: '2024-11-20' },
    { id: 'p4', name: 'Meena Nair', email: 'meena@example.com', phone: '9876543004', dob: '1975-04-30', blood: 'AB+', gender: 'Female', joined: '2025-02-14' },
    { id: 'p5', name: 'Arun Menon', email: 'arun@example.com', phone: '9876543005', dob: '1990-09-12', blood: 'O-', gender: 'Male', joined: '2025-06-01' },
  ];

  const testimonials = [
    { id: 't1', name: 'Kavitha Reddy', rating: 5, text: 'Dr. Samarthana is an exceptional doctor. She took time to understand my symptoms thoroughly and explained everything clearly. I felt truly cared for.', condition: 'Diabetes Management', date: '2026-05-10', approved: true },
    { id: 't2', name: 'Mohan Singh', rating: 5, text: 'Outstanding doctor! She diagnosed my thyroid issue that had been missed for years. Her attention to detail and patient-first approach is remarkable.', condition: 'Thyroid Disorder', date: '2026-04-22', approved: true },
    { id: 't3', name: 'Lakshmi Iyer', rating: 5, text: 'The video consultation service is a lifesaver. Dr. Samarthana is just as thorough online as in person. Highly recommend!', condition: 'Hypertension', date: '2026-06-01', approved: true },
    { id: 't4', name: 'Ravi Shankar', rating: 5, text: 'Best general physician in Koramangala. She never rushes you and always makes sure you leave the clinic with clarity about your health.', condition: 'General Checkup', date: '2026-03-15', approved: true },
    { id: 't5', name: 'Ananya Das', rating: 5, text: 'I was anxious about my diagnosis but Dr. Samarthana put me at ease immediately. Her compassion and expertise are unmatched.', condition: 'Respiratory Infection', date: '2026-05-28', approved: true },
    { id: 't6', name: 'Subramaniam V.', rating: 4, text: 'Very knowledgeable doctor with excellent bedside manner. The clinic is also very clean and well-maintained. Would highly recommend.', condition: 'Geriatric Care', date: '2026-06-10', approved: true },
  ];

  const blogPosts = [
    { id: 'b1', title: 'Understanding Type 2 Diabetes: Prevention & Management', category: 'Diabetes', excerpt: 'Diabetes affects millions globally. Learn the key lifestyle changes that can prevent and effectively manage Type 2 Diabetes.', content: '<p>Diabetes is a chronic condition affecting how your body processes blood sugar...</p>', emoji: '🩺', date: '2026-06-15', readTime: '5 min', tags: ['diabetes', 'lifestyle', 'prevention'], published: true },
    { id: 'b2', title: 'High Blood Pressure: The Silent Killer You Can Manage', category: 'Hypertension', excerpt: 'Hypertension rarely has symptoms until serious damage is done. Here is how to keep it in check.', content: '<p>High blood pressure affects 1 in 3 adults...</p>', emoji: '❤️', date: '2026-06-01', readTime: '4 min', tags: ['hypertension', 'heart', 'lifestyle'], published: true },
    { id: 'b3', title: '10 Daily Habits for a Stronger Immune System', category: 'Wellness', excerpt: 'Your immune system works 24/7. Support it with these science-backed daily habits.', content: '<p>A strong immune system starts with simple daily choices...</p>', emoji: '💪', date: '2026-05-20', readTime: '6 min', tags: ['immunity', 'wellness', 'nutrition'], published: true },
    { id: 'b4', title: 'Thyroid Health: Signs You Shouldn\'t Ignore', category: 'Thyroid', excerpt: 'Fatigue, weight gain, and mood swings could be your thyroid talking. Know the warning signs.', content: '<p>The thyroid gland plays a crucial role...</p>', emoji: '🦋', date: '2026-05-05', readTime: '5 min', tags: ['thyroid', 'women', 'symptoms'], published: true },
    { id: 'b5', title: 'Monsoon Health Guide for Bangalore Residents', category: 'Seasonal Health', excerpt: 'Bangalore\'s monsoon is beautiful but brings health risks. Stay safe with these tips.', content: '<p>Monsoon season in Bangalore...</p>', emoji: '🌧️', date: '2026-06-25', readTime: '4 min', tags: ['monsoon', 'seasonal', 'prevention'], published: true },
    { id: 'b6', title: 'How to Read Your Blood Test Report', category: 'Patient Education', excerpt: 'Blood tests can be confusing. Here\'s a simple guide to understanding your CBC and metabolic panel.', content: '<p>Getting your blood test results...</p>', emoji: '🧪', date: '2026-04-10', readTime: '7 min', tags: ['lab', 'education', 'blood'], published: true },
  ];

  localStorage.setItem('appointments', JSON.stringify(appointments));
  localStorage.setItem('patients', JSON.stringify(patients));
  localStorage.setItem('testimonials', JSON.stringify(testimonials));
  localStorage.setItem('blogPosts', JSON.stringify(blogPosts));
  localStorage.setItem('dataSeedV2', 'true');
}

// ── Initialize ──
document.addEventListener('DOMContentLoaded', () => {
  // Inject nav
  const navPlaceholder = document.getElementById('nav-placeholder');
  if (navPlaceholder) navPlaceholder.innerHTML = buildNav();

  // Inject footer
  const footerPlaceholder = document.getElementById('footer-placeholder');
  if (footerPlaceholder) footerPlaceholder.innerHTML = buildFooter();

  // Inject floating elements
  const floatPlaceholder = document.getElementById('float-placeholder');
  if (floatPlaceholder) floatPlaceholder.innerHTML = buildFloatingElements();
  else {
    const div = document.createElement('div');
    div.id = 'float-placeholder';
    div.innerHTML = buildFloatingElements();
    document.body.appendChild(div);
  }

  // Seed data
  seedDataIfNeeded();

  // Init all features
  initNavScroll();
  initHamburger();
  initBackToTop();
  initScrollReveal();
  initCounters();
  initAccordion();
  initTabs();
});

// Export DOCTOR for use in other files
window.DOCTOR = DOCTOR;
window.BASE_PATH = BASE_PATH;
