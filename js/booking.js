/* ============================================================
   BOOKING.JS — Multi-step Appointment Booking Flow
   ============================================================ */

const SERVICES = [
  { id: 's1', name: 'General Consultation', duration: '20 min', fee: '₹500', icon: '🩺' },
  { id: 's2', name: 'Diabetes Management', duration: '30 min', fee: '₹700', icon: '💉' },
  { id: 's3', name: 'Hypertension Follow-up', duration: '20 min', fee: '₹500', icon: '❤️' },
  { id: 's4', name: 'Thyroid Consultation', duration: '25 min', fee: '₹600', icon: '🦋' },
  { id: 's5', name: 'Preventive Health Check', duration: '40 min', fee: '₹900', icon: '🔬' },
  { id: 's6', name: 'Respiratory Care', duration: '20 min', fee: '₹500', icon: '🫁' },
  { id: 's7', name: 'Geriatric Consultation', duration: '30 min', fee: '₹700', icon: '👴' },
  { id: 's8', name: 'Video Consultation', duration: '15 min', fee: '₹400', icon: '📹' },
  { id: 's9', name: 'Second Opinion', duration: '30 min', fee: '₹800', icon: '📋' },
  { id: 's10', name: 'Lab Report Review', duration: '15 min', fee: '₹350', icon: '🧪' },
  { id: 's11', name: 'Lifestyle & Nutrition Counseling', duration: '30 min', fee: '₹650', icon: '🥗' },
  { id: 's12', name: 'Vaccination Consultation', duration: '15 min', fee: '₹300', icon: '💊' },
];

const CLINIC_SLOTS = ['9:00 AM','9:30 AM','10:00 AM','10:30 AM','11:00 AM','11:30 AM','12:00 PM','12:30 PM','4:00 PM','4:30 PM','5:00 PM','5:30 PM','6:00 PM','6:30 PM','7:00 PM','7:30 PM'];
const VIDEO_SLOTS  = ['9:00 AM','10:00 AM','11:00 AM','12:00 PM','3:00 PM','4:00 PM','5:00 PM','6:00 PM','7:00 PM'];

let bookingState = {
  step: 1,
  type: null,
  service: null,
  date: null,
  time: null,
  calendarMonth: new Date().getMonth(),
  calendarYear: new Date().getFullYear(),
};

// ── Step Navigation ──
function goToStep(n) {
  if (n < 1 || n > 4) return;
  if (n > bookingState.step && !validateCurrentStep()) return;

  document.querySelectorAll('.booking-step').forEach((el, i) => {
    el.classList.toggle('active', i + 1 === n);
  });
  updateStepIndicator(n);
  bookingState.step = n;
  updateSummary();
  window.scrollTo({ top: document.getElementById('booking-section')?.offsetTop - 80 || 0, behavior: 'smooth' });
}

function validateCurrentStep() {
  switch (bookingState.step) {
    case 1:
      if (!bookingState.type) { showToast('Please select a consultation type', 'error'); return false; }
      if (!bookingState.service) { showToast('Please select a service', 'error'); return false; }
      return true;
    case 2:
      if (!bookingState.date) { showToast('Please select a date', 'error'); return false; }
      if (!bookingState.time) { showToast('Please select a time slot', 'error'); return false; }
      return true;
    case 3:
      return validatePatientForm();
    default:
      return true;
  }
}

function validatePatientForm() {
  let valid = true;
  const fields = [
    { id: 'patient-name', msg: 'Name is required' },
    { id: 'patient-phone', msg: 'Phone number is required' },
    { id: 'patient-email', msg: 'Email is required' },
    { id: 'patient-age', msg: 'Age is required' },
    { id: 'patient-gender', msg: 'Please select gender' },
    { id: 'visit-reason', msg: 'Please describe your reason for visit' },
  ];
  fields.forEach(f => {
    const el = document.getElementById(f.id);
    if (!el) return;
    const group = el.closest('.form-group');
    if (!el.value.trim()) {
      if (group) group.classList.add('has-error');
      valid = false;
    } else {
      if (group) group.classList.remove('has-error');
    }
  });
  if (!valid) showToast('Please fill in all required fields', 'error');
  return valid;
}

function updateStepIndicator(step) {
  document.querySelectorAll('.step-item').forEach((item, i) => {
    item.classList.remove('active', 'done');
    if (i + 1 === step) item.classList.add('active');
    if (i + 1 < step) item.classList.add('done');
  });
  document.querySelectorAll('.step-line').forEach((line, i) => {
    line.classList.toggle('done', i + 1 < step);
  });
}

function updateSummary() {
  const items = {
    'sum-type': bookingState.type ? (bookingState.type === 'clinic' ? '🏥 Clinic Visit' : '📹 Video Consultation') : '—',
    'sum-service': bookingState.service?.name || '—',
    'sum-date': bookingState.date ? window.formatDate(bookingState.date) : '—',
    'sum-time': bookingState.time || '—',
    'sum-fee': bookingState.service?.fee || '—',
  };
  Object.entries(items).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  });
}

// ── Consultation Type Selection ──
function initConsultationTypes() {
  document.querySelectorAll('.consult-type-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.consult-type-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      const indicator = btn.querySelector('.check-indicator');
      document.querySelectorAll('.check-indicator').forEach(c => c.innerHTML = '');
      if (indicator) indicator.innerHTML = '✓';
      bookingState.type = btn.dataset.type;
      // Re-render service filter
      filterServicesByType();
    });
  });
}

// ── Service Selection ──
function renderServices() {
  const container = document.getElementById('services-list');
  if (!container) return;
  const preselected = new URLSearchParams(window.location.search).get('service');

  container.innerHTML = SERVICES.map(s => `
    <div class="service-select-card ${preselected === s.id ? 'selected' : ''}" data-id="${s.id}" tabindex="0" role="button" aria-pressed="false">
      <span class="service-select-icon">${s.icon}</span>
      <div class="service-select-info">
        <div class="service-select-name">${s.name}</div>
        <div class="service-select-meta">${s.duration} • ${s.fee}</div>
      </div>
      <div class="service-select-check">✓</div>
    </div>
  `).join('');

  if (preselected) {
    bookingState.service = SERVICES.find(s => s.id === preselected) || null;
  }

  container.querySelectorAll('.service-select-card').forEach(card => {
    card.addEventListener('click', () => {
      container.querySelectorAll('.service-select-card').forEach(c => { c.classList.remove('selected'); c.setAttribute('aria-pressed', 'false'); });
      card.classList.add('selected');
      card.setAttribute('aria-pressed', 'true');
      bookingState.service = SERVICES.find(s => s.id === card.dataset.id) || null;
      updateSummary();
    });
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') card.click(); });
  });
}

function filterServicesByType() { renderServices(); }

// ── Calendar ──
function renderCalendar() {
  const calEl = document.getElementById('booking-calendar');
  if (!calEl) return;

  const { calendarMonth: month, calendarYear: year } = bookingState;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

  // Get booked slots
  const booked = JSON.parse(localStorage.getItem('appointments') || '[]');
  const bookedDates = {};
  booked.forEach(a => {
    if (!bookedDates[a.date]) bookedDates[a.date] = [];
    bookedDates[a.date].push(a.time);
  });

  let html = `
    <div class="calendar-header">
      <button class="calendar-nav" id="cal-prev" aria-label="Previous month">‹</button>
      <strong style="font-size:var(--text-base);color:var(--navy)">${monthNames[month]} ${year}</strong>
      <button class="calendar-nav" id="cal-next" aria-label="Next month">›</button>
    </div>
    <div class="calendar-grid">
      ${dayNames.map(d => `<div class="calendar-day-header">${d}</div>`).join('')}
      ${Array(firstDay).fill('<div class="calendar-day empty"></div>').join('')}
  `;

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const dateObj = new Date(year, month, d);
    const isSunday = dateObj.getDay() === 0;
    const isPast = dateObj < today;
    const isSelected = dateStr === bookingState.date;
    const isToday = dateObj.getTime() === today.getTime();
    const hasSlots = !isSunday && !isPast;
    let cls = 'calendar-day';
    if (isPast || isSunday) cls += ' past';
    if (isSelected) cls += ' selected';
    if (isToday) cls += ' today';
    if (hasSlots) cls += ' has-slots';
    html += `<div class="${cls}" data-date="${dateStr}" ${isPast || isSunday ? '' : 'tabindex="0"'}>${d}</div>`;
  }

  html += '</div>';
  calEl.innerHTML = html;

  // Events
  calEl.querySelectorAll('.calendar-day:not(.past):not(.empty)').forEach(day => {
    day.addEventListener('click', () => {
      calEl.querySelectorAll('.calendar-day').forEach(d => d.classList.remove('selected'));
      day.classList.add('selected');
      bookingState.date = day.dataset.date;
      bookingState.time = null;
      renderTimeSlots(bookedDates[day.dataset.date] || []);
      updateSummary();
    });
  });

  document.getElementById('cal-prev')?.addEventListener('click', () => {
    if (bookingState.calendarMonth === 0) { bookingState.calendarMonth = 11; bookingState.calendarYear--; }
    else { bookingState.calendarMonth--; }
    renderCalendar();
  });
  document.getElementById('cal-next')?.addEventListener('click', () => {
    if (bookingState.calendarMonth === 11) { bookingState.calendarMonth = 0; bookingState.calendarYear++; }
    else { bookingState.calendarMonth++; }
    renderCalendar();
  });
}

function renderTimeSlots(bookedTimes = []) {
  const container = document.getElementById('time-slots');
  if (!container) return;
  const slots = bookingState.type === 'video' ? VIDEO_SLOTS : CLINIC_SLOTS;

  container.innerHTML = `
    <h4 style="margin-bottom:var(--space-4);color:var(--navy)">Available Time Slots</h4>
    <div class="time-slots-grid">
      ${slots.map(slot => {
        const isBooked = bookedTimes.includes(slot);
        const isSelected = slot === bookingState.time;
        return `<div class="time-slot ${isBooked ? 'booked' : ''} ${isSelected ? 'selected' : ''}"
          ${isBooked ? '' : 'data-time="' + slot + '"'}>${slot}${isBooked ? '<br><span style="font-size:10px">Booked</span>' : ''}</div>`;
      }).join('')}
    </div>`;

  container.querySelectorAll('.time-slot:not(.booked)').forEach(slot => {
    slot.addEventListener('click', () => {
      container.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
      slot.classList.add('selected');
      bookingState.time = slot.dataset.time;
      updateSummary();
    });
  });
}

// ── File Upload ──
function initFileUpload() {
  const dropzone = document.getElementById('report-upload');
  const input = document.getElementById('report-input');
  const fileList = document.getElementById('file-list');
  if (!dropzone || !input) return;

  dropzone.addEventListener('click', () => input.click());
  dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('drag-over'); });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('drag-over');
    handleFiles(e.dataTransfer.files);
  });
  input.addEventListener('change', () => handleFiles(input.files));

  function handleFiles(files) {
    if (!fileList) return;
    Array.from(files).forEach(file => {
      const item = document.createElement('div');
      item.style.cssText = 'display:flex;align-items:center;gap:8px;padding:8px;background:var(--primary-light);border-radius:8px;margin-top:8px;font-size:0.85rem;';
      item.innerHTML = `📄 <span style="flex:1">${file.name}</span><span style="color:var(--gray-400)">${(file.size/1024).toFixed(0)} KB</span><button onclick="this.parentElement.remove()" style="background:none;border:none;cursor:pointer;color:var(--gray-400)">✕</button>`;
      fileList.appendChild(item);
    });
  }
}

// ── Confirm Booking ──
function confirmBooking() {
  if (!validatePatientForm()) return;

  const name = document.getElementById('patient-name')?.value;
  const phone = document.getElementById('patient-phone')?.value;
  const email = document.getElementById('patient-email')?.value;
  const age = document.getElementById('patient-age')?.value;
  const gender = document.getElementById('patient-gender')?.value;
  const reason = document.getElementById('visit-reason')?.value;

  const patientUser = JSON.parse(localStorage.getItem('patientUser') || 'null');

  const newAppt = {
    id: 'SV-APT' + Date.now(),
    refNumber: window.generateRefNumber(),
    patientId: patientUser?.id || 'guest_' + Date.now(),
    patientName: name,
    patientPhone: phone,
    patientEmail: email,
    patientAge: age,
    patientGender: gender,
    service: bookingState.service?.name,
    serviceId: bookingState.service?.id,
    type: bookingState.type,
    date: bookingState.date,
    time: bookingState.time,
    fee: bookingState.service?.fee,
    reason: reason,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
  appointments.push(newAppt);
  localStorage.setItem('appointments', JSON.stringify(appointments));

  // Store last booking for confirmation page
  localStorage.setItem('lastBooking', JSON.stringify(newAppt));

  showToast('Appointment booked successfully!', 'success');
  setTimeout(() => { window.location.href = 'confirmation.html'; }, 800);
}

// ── Payment Method Toggle ──
function initPaymentToggle() {
  document.querySelectorAll('.payment-option').forEach(opt => {
    opt.addEventListener('click', () => {
      document.querySelectorAll('.payment-option').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
    });
  });
}

// ── Initialize ──
document.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById('booking-section')) return;

  renderServices();
  initConsultationTypes();
  renderCalendar();
  initFileUpload();
  initPaymentToggle();

  // Check URL params for pre-selection
  const params = new URLSearchParams(window.location.search);
  if (params.get('type') === 'video') {
    const videoBtn = document.querySelector('[data-type="video"]');
    if (videoBtn) videoBtn.click();
  }

  // Step navigation buttons
  document.getElementById('btn-step1-next')?.addEventListener('click', () => goToStep(2));
  document.getElementById('btn-step2-prev')?.addEventListener('click', () => goToStep(1));
  document.getElementById('btn-step2-next')?.addEventListener('click', () => goToStep(3));
  document.getElementById('btn-step3-prev')?.addEventListener('click', () => goToStep(2));
  document.getElementById('btn-step3-next')?.addEventListener('click', () => goToStep(4));
  document.getElementById('btn-step4-prev')?.addEventListener('click', () => goToStep(3));
  document.getElementById('btn-confirm')?.addEventListener('click', confirmBooking);

  // Initialize step 1
  updateStepIndicator(1);
  updateSummary();
});

window.SERVICES = SERVICES;
