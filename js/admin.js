/* ============================================================
   ADMIN.JS — Admin Dashboard Logic + Shared Utilities
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  const path = window.location.pathname;
  if (path.includes('/admin/login')) return; // skip for login page

  const admin = JSON.parse(localStorage.getItem('adminUser') || 'null');
  if (!admin) return; // auth.js handles redirect

  // Build sidebar
  buildAdminSidebar(admin);

  // Page-specific init
  if (path.includes('/admin/dashboard')) initAdminDashboard();
  if (path.includes('/admin/appointments')) initAdminAppointments();
  if (path.includes('/admin/patients')) initAdminPatients();
  if (path.includes('/admin/blog')) initAdminBlog();
  if (path.includes('/admin/testimonials')) initAdminTestimonials();
  if (path.includes('/admin/availability')) initAdminAvailability();
  if (path.includes('/admin/services')) initAdminServices();
  if (path.includes('/admin/prescriptions')) initAdminPrescriptions();

  // Logout
  document.getElementById('admin-logout-btn')?.addEventListener('click', () => {
    if (confirm('Sign out of admin panel?')) window.logoutAdmin();
  });

  // Sidebar toggle for mobile
  const toggle = document.getElementById('sidebar-toggle');
  const sidebar = document.getElementById('admin-sidebar');
  toggle?.addEventListener('click', () => sidebar?.classList.toggle('open'));
});

function buildAdminSidebar(admin) {
  const sidebar = document.getElementById('admin-sidebar');
  if (!sidebar) return;
  const page = window.location.pathname.split('/').pop();
  const links = [
    { href: 'dashboard.html', icon: '📊', label: 'Dashboard' },
    { href: 'appointments.html', icon: '📅', label: 'Appointments', badge: getPendingCount() },
    { href: 'patients.html', icon: '👥', label: 'Patients' },
    { href: 'prescriptions.html', icon: '💊', label: 'Prescriptions' },
    { href: 'availability.html', icon: '🕐', label: 'Availability' },
    { href: 'services.html', icon: '🩺', label: 'Services' },
    { href: 'testimonials.html', icon: '⭐', label: 'Testimonials' },
    { href: 'blog.html', icon: '📝', label: 'Blog Posts' },
  ];

  sidebar.innerHTML = `
    <div class="sidebar-logo">
      <div class="logo-icon" style="width:36px;height:36px;font-size:1rem">✦</div>
      <div class="logo-text">
        <div class="logo-name" style="font-size:0.875rem">Admin Panel</div>
        <div class="logo-title" style="font-size:0.7rem;color:rgba(255,255,255,0.45)">Samarthana Clinic</div>
      </div>
    </div>
    <nav class="sidebar-nav">
      <div class="sidebar-section">
        <div class="sidebar-section-title">Main</div>
        ${links.map(l => `
          <a href="${l.href}" class="sidebar-link ${page === l.href ? 'active' : ''}">
            <span class="icon">${l.icon}</span>
            ${l.label}
            ${l.badge ? `<span class="badge-count">${l.badge}</span>` : ''}
          </a>
        `).join('')}
      </div>
      <div class="sidebar-section">
        <div class="sidebar-section-title">Site</div>
        <a href="../index.html" class="sidebar-link" target="_blank">
          <span class="icon">🌐</span> View Website
        </a>
      </div>
    </nav>
    <div class="sidebar-footer">
      <div class="sidebar-user">
        <div class="sidebar-avatar">${window.getInitials ? window.getInitials(admin.name) : 'AD'}</div>
        <div>
          <div class="sidebar-user-name">${admin.name.split(' ').slice(0,2).join(' ')}</div>
          <div class="sidebar-user-role">Administrator</div>
        </div>
      </div>
      <button id="admin-logout-btn" class="btn btn-sm btn-danger btn-block" style="margin-top:8px">Sign Out</button>
    </div>`;
}

function getPendingCount() {
  const appts = JSON.parse(localStorage.getItem('appointments') || '[]');
  return appts.filter(a => a.status === 'pending').length || 0;
}

// ── DASHBOARD ──
function initAdminDashboard() {
  const appts = JSON.parse(localStorage.getItem('appointments') || '[]');
  const patients = JSON.parse(localStorage.getItem('patients') || '[]');
  const today = new Date().toISOString().split('T')[0];

  const todayAppts = appts.filter(a => a.date === today).length;
  const pending = appts.filter(a => a.status === 'pending').length;
  const completed = appts.filter(a => a.status === 'completed').length;
  const totalRevenue = appts.filter(a => a.status === 'completed').reduce((sum, a) => {
    const fee = parseInt((a.fee || '₹500').replace(/[^0-9]/g, '')) || 500;
    return sum + fee;
  }, 0);

  // Stats
  setEl('dash-today', todayAppts);
  setEl('dash-total-patients', patients.length);
  setEl('dash-pending', pending);
  setEl('dash-revenue', '₹' + totalRevenue.toLocaleString('en-IN'));

  // Recent appointments table
  renderRecentAppointments(appts.slice(0, 8));

  // Draw bar chart
  drawWeeklyChart(appts);

  // Quick actions
  renderQuickActions();
}

function setEl(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

function renderRecentAppointments(appts) {
  const tbody = document.getElementById('recent-appts-body');
  if (!tbody) return;
  tbody.innerHTML = appts.map(a => `
    <tr>
      <td><code style="font-size:11px;background:var(--gray-100);padding:2px 6px;border-radius:4px">${a.refNumber}</code></td>
      <td><strong>${a.patientName}</strong></td>
      <td>${a.service}</td>
      <td>${window.formatDate ? window.formatDate(a.date) : a.date}, ${a.time}</td>
      <td>${a.type === 'video' ? '📹 Video' : '🏥 Clinic'}</td>
      <td><span class="badge badge-${statusBadge(a.status)}">${a.status}</span></td>
      <td>
        <select onchange="changeApptStatus('${a.id}', this.value)" style="font-size:12px;padding:4px 8px;border:1px solid var(--gray-200);border-radius:6px;cursor:pointer">
          ${['pending','confirmed','completed','cancelled'].map(s => `<option ${s === a.status ? 'selected' : ''} value="${s}">${s.charAt(0).toUpperCase()+s.slice(1)}</option>`).join('')}
        </select>
      </td>
    </tr>
  `).join('');
}

function statusBadge(status) {
  const map = { confirmed: 'success', pending: 'warning', cancelled: 'danger', completed: 'info' };
  return map[status] || 'primary';
}

window.changeApptStatus = function(id, status) {
  const appts = JSON.parse(localStorage.getItem('appointments') || '[]');
  const idx = appts.findIndex(a => a.id === id);
  if (idx !== -1) { appts[idx].status = status; localStorage.setItem('appointments', JSON.stringify(appts)); }
  showToast(`Status updated to "${status}"`, 'success');
  // Refresh counts
  if (window.location.pathname.includes('/admin/dashboard')) initAdminDashboard();
  if (window.location.pathname.includes('/admin/appointments')) initAdminAppointments();
};

function drawWeeklyChart(appts) {
  const chart = document.getElementById('weekly-chart');
  if (!chart) return;

  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const counts = [3,5,4,7,6,8,2]; // mock weekly data
  const max = Math.max(...counts);

  chart.innerHTML = `<div class="chart-placeholder">
    ${days.map((d, i) => `
      <div class="bar-group">
        <div class="bar" style="height:${(counts[i]/max)*160}px" title="${d}: ${counts[i]} appointments"></div>
        <div class="bar-label">${d}</div>
      </div>
    `).join('')}
  </div>`;
}

function renderQuickActions() {
  const el = document.getElementById('quick-actions-grid');
  if (!el) return;
  const actions = [
    { icon: '📅', label: 'Appointments', href: 'appointments.html' },
    { icon: '👥', label: 'Patients', href: 'patients.html' },
    { icon: '🕐', label: 'Availability', href: 'availability.html' },
    { icon: '📝', label: 'Blog Posts', href: 'blog.html' },
  ];
  el.innerHTML = actions.map(a => `
    <a href="${a.href}" class="quick-action-card">
      <div class="quick-action-icon">${a.icon}</div>
      <div class="quick-action-label">${a.label}</div>
    </a>
  `).join('');
}

// ── APPOINTMENTS ──
function initAdminAppointments() {
  let appts = JSON.parse(localStorage.getItem('appointments') || '[]');
  let filter = 'all';
  let search = '';

  function render() {
    let list = [...appts].sort((a, b) => new Date(b.date) - new Date(a.date));
    if (filter !== 'all') list = list.filter(a => a.status === filter);
    if (search) list = list.filter(a => a.patientName?.toLowerCase().includes(search) || a.service?.toLowerCase().includes(search) || a.refNumber?.toLowerCase().includes(search));
    setEl('appts-count', list.length + ' appointment(s)');
    const tbody = document.getElementById('appts-table-body');
    if (!tbody) return;
    tbody.innerHTML = list.length ? list.map(a => `
      <tr>
        <td><code style="font-size:11px;background:var(--gray-100);padding:2px 6px;border-radius:4px">${a.refNumber}</code></td>
        <td><strong>${a.patientName}</strong><br><span style="font-size:11px;color:var(--gray-400)">${a.patientPhone || ''}</span></td>
        <td>${a.service}</td>
        <td>${window.formatDate ? window.formatDate(a.date) : a.date}<br><span style="font-size:11px;color:var(--gray-400)">${a.time}</span></td>
        <td>${a.type === 'video' ? '📹 Video' : '🏥 Clinic'}</td>
        <td><span class="badge badge-${statusBadge(a.status)}">${a.status}</span></td>
        <td>
          <select onchange="changeApptStatus('${a.id}', this.value)" style="font-size:12px;padding:4px 8px;border:1px solid var(--gray-200);border-radius:6px">
            ${['pending','confirmed','completed','cancelled'].map(s => `<option ${s===a.status?'selected':''} value="${s}">${s.charAt(0).toUpperCase()+s.slice(1)}</option>`).join('')}
          </select>
        </td>
      </tr>
    `).join('') : '<tr><td colspan="7"><div class="empty-state"><div class="empty-state-icon">📅</div><h3>No appointments</h3></div></td></tr>';
  }

  // Filter buttons
  document.querySelectorAll('[data-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-filter]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filter = btn.dataset.filter;
      render();
    });
  });

  // Search
  document.getElementById('appts-search')?.addEventListener('input', (e) => {
    search = e.target.value.toLowerCase();
    render();
  });

  render();
}

// ── PATIENTS ──
function initAdminPatients() {
  const patients = JSON.parse(localStorage.getItem('patients') || '[]');
  const appts = JSON.parse(localStorage.getItem('appointments') || '[]');

  const tbody = document.getElementById('patients-table-body');
  if (!tbody) return;

  function render(list) {
    tbody.innerHTML = list.length ? list.map(p => {
      const patientAppts = appts.filter(a => a.patientId === p.id);
      return `
        <tr>
          <td>
            <div style="display:flex;align-items:center;gap:10px">
              <div class="sidebar-avatar" style="width:36px;height:36px;font-size:12px">${window.getInitials ? window.getInitials(p.name) : p.name[0]}</div>
              <div><strong>${p.name}</strong><br><span style="font-size:11px;color:var(--gray-400)">${p.id}</span></div>
            </div>
          </td>
          <td>${p.email}<br><span style="font-size:11px;color:var(--gray-400)">${p.phone || ''}</span></td>
          <td>${p.blood || '—'}</td>
          <td>${p.gender || '—'}</td>
          <td>${patientAppts.length}</td>
          <td>${p.joined || '—'}</td>
          <td>
            <button class="btn btn-sm btn-secondary" onclick="viewPatient('${p.id}')">View</button>
          </td>
        </tr>`;
    }).join('') : '<tr><td colspan="7"><div class="empty-state"><div class="empty-state-icon">👥</div><h3>No patients yet</h3></div></td></tr>';
  }

  render(patients);
  setEl('patients-count', patients.length + ' patient(s)');

  document.getElementById('patients-search')?.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    render(patients.filter(p => p.name.toLowerCase().includes(q) || p.email.toLowerCase().includes(q)));
  });
}

window.viewPatient = function(id) {
  const patients = JSON.parse(localStorage.getItem('patients') || '[]');
  const p = patients.find(pt => pt.id === id);
  if (!p) return;
  showToast(`Viewing patient: ${p.name}`, 'info');
};

// ── BLOG ──
function initAdminBlog() {
  let posts = JSON.parse(localStorage.getItem('blogPosts') || '[]');
  renderBlogTable(posts);

  document.getElementById('add-blog-btn')?.addEventListener('click', () => {
    openModal('blog-modal');
  });
  document.getElementById('save-blog-btn')?.addEventListener('click', () => {
    const title = document.getElementById('blog-title-input')?.value;
    const category = document.getElementById('blog-cat-input')?.value;
    const excerpt = document.getElementById('blog-excerpt-input')?.value;
    if (!title || !excerpt) { showToast('Please fill in required fields', 'error'); return; }
    const newPost = {
      id: 'b' + Date.now(),
      title, category: category || 'General',
      excerpt,
      content: `<p>${excerpt}</p>`,
      emoji: '📝',
      date: new Date().toISOString().split('T')[0],
      readTime: '3 min',
      tags: [],
      published: true
    };
    posts = JSON.parse(localStorage.getItem('blogPosts') || '[]');
    posts.unshift(newPost);
    localStorage.setItem('blogPosts', JSON.stringify(posts));
    closeModal('blog-modal');
    renderBlogTable(posts);
    showToast('Blog post published!', 'success');
  });
}

function renderBlogTable(posts) {
  const tbody = document.getElementById('blog-table-body');
  if (!tbody) return;
  tbody.innerHTML = posts.map(p => `
    <tr>
      <td>${p.emoji} <strong>${p.title}</strong></td>
      <td>${p.category}</td>
      <td>${p.date}</td>
      <td>${p.readTime}</td>
      <td><span class="badge badge-${p.published ? 'success' : 'warning'}">${p.published ? 'Published' : 'Draft'}</span></td>
      <td>
        <button class="btn btn-sm btn-secondary" onclick="toggleBlogPublish('${p.id}')">Toggle</button>
        <button class="btn btn-sm btn-danger" onclick="deleteBlogPost('${p.id}')">Delete</button>
      </td>
    </tr>
  `).join('');
}

window.toggleBlogPublish = function(id) {
  let posts = JSON.parse(localStorage.getItem('blogPosts') || '[]');
  const idx = posts.findIndex(p => p.id === id);
  if (idx !== -1) { posts[idx].published = !posts[idx].published; localStorage.setItem('blogPosts', JSON.stringify(posts)); }
  renderBlogTable(posts);
  showToast('Post status updated', 'success');
};

window.deleteBlogPost = function(id) {
  if (!confirm('Delete this blog post?')) return;
  let posts = JSON.parse(localStorage.getItem('blogPosts') || '[]');
  posts = posts.filter(p => p.id !== id);
  localStorage.setItem('blogPosts', JSON.stringify(posts));
  renderBlogTable(posts);
  showToast('Post deleted', 'success');
};

// ── TESTIMONIALS ──
function initAdminTestimonials() {
  let testimonials = JSON.parse(localStorage.getItem('testimonials') || '[]');
  renderTestimonialsTable(testimonials);
}

function renderTestimonialsTable(testimonials) {
  const tbody = document.getElementById('testimonials-table-body');
  if (!tbody) return;
  tbody.innerHTML = testimonials.map(t => `
    <tr>
      <td><strong>${t.name}</strong></td>
      <td>${'⭐'.repeat(t.rating)}</td>
      <td style="max-width:280px;font-size:12px">${t.text.substring(0, 80)}...</td>
      <td>${t.condition}</td>
      <td><span class="badge badge-${t.approved ? 'success' : 'warning'}">${t.approved ? 'Approved' : 'Pending'}</span></td>
      <td>
        <button class="btn btn-sm btn-${t.approved ? 'secondary' : 'success'}" onclick="toggleTestimonial('${t.id}')">
          ${t.approved ? 'Unapprove' : 'Approve'}
        </button>
        <button class="btn btn-sm btn-danger" onclick="deleteTestimonial('${t.id}')">Delete</button>
      </td>
    </tr>
  `).join('');
}

window.toggleTestimonial = function(id) {
  let ts = JSON.parse(localStorage.getItem('testimonials') || '[]');
  const idx = ts.findIndex(t => t.id === id);
  if (idx !== -1) { ts[idx].approved = !ts[idx].approved; localStorage.setItem('testimonials', JSON.stringify(ts)); }
  renderTestimonialsTable(ts);
  showToast('Testimonial status updated', 'success');
};

window.deleteTestimonial = function(id) {
  if (!confirm('Delete this testimonial?')) return;
  let ts = JSON.parse(localStorage.getItem('testimonials') || '[]');
  ts = ts.filter(t => t.id !== id);
  localStorage.setItem('testimonials', JSON.stringify(ts));
  renderTestimonialsTable(ts);
  showToast('Testimonial deleted', 'success');
};

// ── AVAILABILITY ──
function initAdminAvailability() {
  const schedule = {
    Monday: [{ start: '09:00', end: '13:00', type: 'clinic' }, { start: '16:00', end: '20:00', type: 'clinic' }],
    Tuesday: [{ start: '09:00', end: '13:00', type: 'clinic' }, { start: '16:00', end: '20:00', type: 'clinic' }],
    Wednesday: [{ start: '09:00', end: '13:00', type: 'clinic' }, { start: '16:00', end: '20:00', type: 'video' }],
    Thursday: [{ start: '09:00', end: '13:00', type: 'clinic' }, { start: '16:00', end: '20:00', type: 'clinic' }],
    Friday: [{ start: '09:00', end: '13:00', type: 'clinic' }, { start: '16:00', end: '20:00', type: 'clinic' }],
    Saturday: [{ start: '09:00', end: '14:00', type: 'clinic' }],
    Sunday: [],
  };

  const container = document.getElementById('availability-grid');
  if (!container) return;
  container.innerHTML = Object.entries(schedule).map(([day, slots]) => `
    <div class="avail-day-card">
      <div class="avail-day-name">${day}</div>
      ${slots.length ? slots.map(s => `
        <div class="avail-slot ${s.type === 'video' ? '' : ''}">${s.start} – ${s.end}<br><span style="font-size:10px">${s.type}</span></div>
      `).join('') : '<div class="avail-slot closed">Closed</div>'}
    </div>
  `).join('');
}

// ── SERVICES ADMIN ──
function initAdminServices() {
  const SERVICES = window.SERVICES || [];
  const tbody = document.getElementById('services-table-body');
  if (!tbody || !SERVICES.length) return;
  tbody.innerHTML = SERVICES.map(s => `
    <tr>
      <td>${s.icon} <strong>${s.name}</strong></td>
      <td>${s.duration}</td>
      <td>${s.fee}</td>
      <td><span class="badge badge-success">Active</span></td>
      <td>
        <button class="btn btn-sm btn-secondary">Edit</button>
      </td>
    </tr>
  `).join('');
}

// ── PRESCRIPTIONS ADMIN ──
function initAdminPrescriptions() {
  const appts = JSON.parse(localStorage.getItem('appointments') || '[]');
  const completed = appts.filter(a => a.status === 'completed');
  const tbody = document.getElementById('prescriptions-table-body');
  if (!tbody) return;
  tbody.innerHTML = completed.length ? completed.map(a => `
    <tr>
      <td>${a.refNumber}</td>
      <td>${a.patientName}</td>
      <td>${a.service}</td>
      <td>${window.formatDate ? window.formatDate(a.date) : a.date}</td>
      <td>
        <button class="btn btn-sm btn-primary" onclick="window.downloadPrescription && downloadPrescription('${a.id}')">📥 Download</button>
      </td>
    </tr>
  `).join('') : '<tr><td colspan="5"><div class="empty-state"><div class="empty-state-icon">💊</div><h3>No prescriptions yet</h3></div></td></tr>';
}
