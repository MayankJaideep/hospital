/* ============================================================
   PATIENT-DASHBOARD.JS — Patient Portal Logic
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  const user = JSON.parse(localStorage.getItem('patientUser') || 'null');
  if (!user) return; // auth.js handles redirect

  initPatientDashboard(user);
});

function initPatientDashboard(user) {
  // Update UI with user info
  document.querySelectorAll('[data-user-name]').forEach(el => el.textContent = user.name);
  document.querySelectorAll('[data-user-email]').forEach(el => el.textContent = user.email);
  document.querySelectorAll('[data-user-initials]').forEach(el => el.textContent = window.getInitials(user.name));
  document.querySelectorAll('[data-user-since]').forEach(el => el.textContent = 'Member since ' + (user.joined ? new Date(user.joined).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : 'Recently'));

  // Load appointments
  const appointments = getMyAppointments(user.id);
  renderDashboardStats(appointments);
  renderUpcomingAppointments(appointments, user.id);
  renderAppointmentHistory(appointments, user.id);
  renderPrescriptions(appointments);

  // Tab switching
  initTabs();

  // Logout
  document.getElementById('patient-logout-btn')?.addEventListener('click', () => {
    if (confirm('Are you sure you want to sign out?')) window.logoutPatient();
  });
}

function getMyAppointments(userId) {
  const all = JSON.parse(localStorage.getItem('appointments') || '[]');
  // Include both matched patient IDs and name-based (for guest bookings)
  return all.filter(a => a.patientId === userId || a.patientId?.startsWith('guest_')).sort((a, b) => new Date(b.date) - new Date(a.date));
}

function renderDashboardStats(appts) {
  const upcoming = appts.filter(a => ['pending','confirmed'].includes(a.status) && new Date(a.date) >= new Date()).length;
  const completed = appts.filter(a => a.status === 'completed').length;
  const total = appts.length;

  const els = {
    'stat-upcoming': upcoming,
    'stat-completed': completed,
    'stat-total': total,
  };
  Object.entries(els).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  });
}

function renderUpcomingAppointments(appts, userId) {
  const container = document.getElementById('upcoming-appointments');
  if (!container) return;

  const upcoming = appts.filter(a => ['pending','confirmed'].includes(a.status) && new Date(a.date) >= new Date());

  if (upcoming.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📅</div>
        <h3>No Upcoming Appointments</h3>
        <p>You don't have any upcoming appointments. Book one now!</p>
        <a href="../book.html" class="btn btn-primary mt-4">Book Appointment</a>
      </div>`;
    return;
  }

  container.innerHTML = upcoming.map(appt => `
    <div class="appointment-card ${appt.status}" id="appt-${appt.id}">
      <div class="appt-date-box">
        <div class="appt-day">${new Date(appt.date).getDate()}</div>
        <div class="appt-month">${new Date(appt.date).toLocaleString('en-IN', { month: 'short' })}</div>
      </div>
      <div class="appt-info">
        <div class="appt-service">${appt.service}</div>
        <div class="appt-time">⏰ ${appt.time} &nbsp;•&nbsp; ${new Date(appt.date).toLocaleDateString('en-IN', { weekday: 'long' })}</div>
        <div class="appt-type-badge">${appt.type === 'video' ? '📹 Video Consultation' : '🏥 Clinic Visit'}</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;flex-shrink:0">
        <span class="badge badge-${appt.status === 'confirmed' ? 'success' : 'warning'}">${appt.status.charAt(0).toUpperCase() + appt.status.slice(1)}</span>
        <span style="font-size:var(--text-xs);color:var(--gray-400)">Ref: ${appt.refNumber}</span>
        <button class="btn btn-sm btn-danger" onclick="cancelMyAppt('${appt.id}','${userId}')">Cancel</button>
      </div>
    </div>
  `).join('');
}

function renderAppointmentHistory(appts, userId) {
  const container = document.getElementById('appointment-history');
  if (!container) return;

  const past = appts.filter(a => a.status === 'completed' || a.status === 'cancelled' || new Date(a.date) < new Date());

  if (past.length === 0) {
    container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">🕐</div><h3>No History Yet</h3><p>Your past appointments will appear here.</p></div>`;
    return;
  }

  container.innerHTML = `
    <div class="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Ref No.</th>
            <th>Service</th>
            <th>Date & Time</th>
            <th>Type</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          ${past.map(a => `
            <tr>
              <td><code style="font-size:var(--text-xs);background:var(--gray-100);padding:2px 6px;border-radius:4px">${a.refNumber}</code></td>
              <td>${a.service}</td>
              <td>${window.formatDate(a.date)}, ${a.time}</td>
              <td>${a.type === 'video' ? '📹 Video' : '🏥 Clinic'}</td>
              <td><span class="badge badge-${a.status === 'completed' ? 'success' : a.status === 'cancelled' ? 'danger' : 'warning'}">${a.status}</span></td>
              <td>
                ${a.status === 'completed' ? `<button class="btn btn-sm btn-secondary" onclick="downloadPrescription('${a.id}')">📄 Prescription</button>` : '—'}
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>`;
}

function renderPrescriptions(appts) {
  const container = document.getElementById('prescriptions-list');
  if (!container) return;

  const completed = appts.filter(a => a.status === 'completed');

  if (completed.length === 0) {
    container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">💊</div><h3>No Prescriptions</h3><p>Prescriptions from completed appointments will appear here.</p></div>`;
    return;
  }

  container.innerHTML = completed.map(a => `
    <div class="prescription-card">
      <div class="prescription-header">
        <div>
          <div class="rx-symbol">Rx</div>
          <div style="font-size:var(--text-xs);color:var(--gray-400);margin-top:4px">${window.formatDate(a.date)}</div>
        </div>
        <div style="text-align:right">
          <div style="font-size:var(--text-sm);font-weight:var(--fw-semi);color:var(--navy)">Dr. Samarthana Vijaykumar</div>
          <div style="font-size:var(--text-xs);color:var(--gray-400)">MBBS, MD (Internal Medicine)</div>
          <div style="font-size:var(--text-xs);color:var(--gray-400);margin-top:2px">Ref: ${a.refNumber}</div>
        </div>
      </div>
      <div style="margin-bottom:var(--space-3)">
        <div style="font-size:var(--text-sm);font-weight:var(--fw-medium);color:var(--navy);margin-bottom:8px">${a.service}</div>
        <div style="font-size:var(--text-xs);color:var(--gray-500)">Reason: ${a.reason || 'Routine consultation'}</div>
      </div>
      <div class="prescription-med">
        <span class="med-name">Tab. Paracetamol 500mg</span>
        <span class="med-dose">1-0-1</span>
        <span class="med-duration">5 days</span>
      </div>
      <div class="prescription-med">
        <span class="med-name">Tab. Vitamin D3 60000 IU</span>
        <span class="med-dose">Once weekly</span>
        <span class="med-duration">8 weeks</span>
      </div>
      <div style="margin-top:var(--space-4);display:flex;justify-content:flex-end">
        <button class="btn btn-sm btn-primary" onclick="downloadPrescription('${a.id}')">📥 Download PDF</button>
      </div>
    </div>
  `).join('');
}

window.cancelMyAppt = function(apptId, userId) {
  if (!confirm('Are you sure you want to cancel this appointment?')) return;
  const result = window.cancelAppointment(apptId, userId);
  if (result.success) {
    showToast('Appointment cancelled successfully', 'success');
    const user = JSON.parse(localStorage.getItem('patientUser') || '{}');
    const appts = getMyAppointments(user.id);
    renderUpcomingAppointments(appts, user.id);
    renderDashboardStats(appts);
  } else {
    showToast(result.message || 'Could not cancel appointment', 'error');
  }
};

window.downloadPrescription = function(apptId) {
  showToast('Generating prescription PDF...', 'info');
  setTimeout(() => {
    // Create a simple text-based prescription for download
    const appts = JSON.parse(localStorage.getItem('appointments') || '[]');
    const appt = appts.find(a => a.id === apptId);
    if (!appt) return;
    const content = `
SAMARTHANA WELLNESS CLINIC
Dr. Samarthana Vijaykumar
MBBS, MD (Internal Medicine)
#42, 3rd Cross, Koramangala 5th Block, Bangalore – 560 095
Ph: +91 98765 43210

─────────────────────────────────
PRESCRIPTION
─────────────────────────────────
Reference No : ${appt.refNumber}
Date         : ${window.formatDate(appt.date)}
Patient      : ${appt.patientName}
Age/Gender   : ${appt.patientAge || 'N/A'} / ${appt.patientGender || 'N/A'}
Service      : ${appt.service}

Rx:
1. Tab. Paracetamol 500mg  —  1-0-1  —  5 days
2. Tab. Vitamin D3 60000 IU  —  Once weekly  —  8 weeks

Advice: Rest, adequate hydration, balanced diet.
Follow up: After 2 weeks or if symptoms persist.

─────────────────────────────────
Signature: Dr. Samarthana Vijaykumar
    `;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Prescription_${appt.refNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Prescription downloaded!', 'success');
  }, 1000);
};
