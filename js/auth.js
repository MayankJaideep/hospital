/* ============================================================
   AUTH.JS — Patient & Admin Authentication
   LocalStorage-based auth with route guards
   ============================================================ */

const ADMIN_CREDENTIALS = {
  email: 'admin@drsamarthana.com',
  password: 'admin123',
  name: 'Dr. Samarthana Vijaykumar',
  role: 'admin'
};

// ── Route Guard for Patient Pages ──
window.requirePatientAuth = function() {
  const user = JSON.parse(localStorage.getItem('patientUser') || 'null');
  if (!user) {
    const current = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.href = `../patient/login.html?redirect=${current}`;
    return null;
  }
  return user;
};

// ── Route Guard for Admin Pages ──
window.requireAdminAuth = function() {
  const admin = JSON.parse(localStorage.getItem('adminUser') || 'null');
  if (!admin) {
    window.location.href = '../admin/login.html';
    return null;
  }
  return admin;
};

// ── Patient Registration ──
window.registerPatient = function(data) {
  const patients = JSON.parse(localStorage.getItem('patients') || '[]');
  const existing = patients.find(p => p.email === data.email);
  if (existing) return { success: false, message: 'An account with this email already exists.' };

  const newPatient = {
    id: 'p' + Date.now(),
    name: data.name,
    email: data.email,
    phone: data.phone,
    password: data.password,
    dob: data.dob || '',
    blood: data.blood || '',
    gender: data.gender || '',
    joined: new Date().toISOString().split('T')[0],
    appointments: []
  };
  patients.push(newPatient);
  localStorage.setItem('patients', JSON.stringify(patients));

  const sessionUser = { ...newPatient };
  delete sessionUser.password;
  localStorage.setItem('patientUser', JSON.stringify(sessionUser));
  return { success: true, user: sessionUser };
};

// ── Patient Login ──
window.loginPatient = function(email, password) {
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanPass  = (password || '').trim();

  // Handle case where Admin tries to log in through the patient portal
  if (cleanEmail === ADMIN_CREDENTIALS.email.toLowerCase() && cleanPass === ADMIN_CREDENTIALS.password) {
    const adminSession = { email: ADMIN_CREDENTIALS.email, name: ADMIN_CREDENTIALS.name, role: 'admin', loginTime: new Date().toISOString() };
    localStorage.setItem('adminUser', JSON.stringify(adminSession));
    return { success: true, isAdmin: true, user: adminSession };
  }

  const patients = JSON.parse(localStorage.getItem('patients') || '[]');
  const patient = patients.find(p => p.email.toLowerCase() === cleanEmail && p.password === cleanPass);
  if (!patient) return { success: false, message: 'Invalid email or password.' };

  const sessionUser = { ...patient };
  delete sessionUser.password;
  localStorage.setItem('patientUser', JSON.stringify(sessionUser));
  return { success: true, user: sessionUser };
};

// ── Patient Logout ──
window.logoutPatient = function() {
  localStorage.removeItem('patientUser');
  window.location.href = '../patient/login.html';
};

// ── Admin Login ──
window.loginAdmin = function(email, password) {
  const cleanEmail = (email || '').trim().toLowerCase();
  const cleanPass  = (password || '').trim();
  if (
    cleanEmail === ADMIN_CREDENTIALS.email.toLowerCase() &&
    cleanPass  === ADMIN_CREDENTIALS.password
  ) {
    const adminSession = { email: ADMIN_CREDENTIALS.email, name: ADMIN_CREDENTIALS.name, role: 'admin', loginTime: new Date().toISOString() };
    localStorage.setItem('adminUser', JSON.stringify(adminSession));
    return { success: true, user: adminSession };
  }
  return { success: false, message: 'Invalid credentials. Use admin@drsamarthana.com / admin123' };
};

// ── Admin Logout ──
window.logoutAdmin = function() {
  localStorage.removeItem('adminUser');
  window.location.href = '../admin/login.html';
};

// ── Get Current Patient ──
window.getCurrentPatient = function() {
  return JSON.parse(localStorage.getItem('patientUser') || 'null');
};

// ── Update Patient Profile ──
window.updatePatientProfile = function(updates) {
  const user = getCurrentPatient();
  if (!user) return { success: false };

  const patients = JSON.parse(localStorage.getItem('patients') || '[]');
  const idx = patients.findIndex(p => p.id === user.id);
  if (idx === -1) return { success: false };

  Object.assign(patients[idx], updates);
  localStorage.setItem('patients', JSON.stringify(patients));

  const updated = { ...patients[idx] };
  delete updated.password;
  localStorage.setItem('patientUser', JSON.stringify(updated));
  return { success: true, user: updated };
};

// ── Get Patient Appointments ──
window.getPatientAppointments = function(patientId) {
  const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
  return appointments.filter(a => a.patientId === patientId).sort((a, b) => new Date(b.date) - new Date(a.date));
};

// ── Cancel Appointment ──
window.cancelAppointment = function(apptId, patientId) {
  const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
  const idx = appointments.findIndex(a => a.id === apptId && a.patientId === patientId);
  if (idx === -1) return { success: false };
  if (appointments[idx].status === 'completed') return { success: false, message: 'Cannot cancel a completed appointment.' };

  appointments[idx].status = 'cancelled';
  appointments[idx].cancelledAt = new Date().toISOString();
  localStorage.setItem('appointments', JSON.stringify(appointments));
  return { success: true };
};

// Init auth state on page load for admin/patient routes
document.addEventListener('DOMContentLoaded', () => {
  const path = window.location.pathname;

  // Patient dashboard guard
  if (path.includes('/patient/dashboard') || path.includes('/patient/profile')) {
    const user = JSON.parse(localStorage.getItem('patientUser') || 'null');
    if (!user) {
      window.location.href = '../patient/login.html';
    }
  }

  // Admin guard
  if (path.includes('/admin/') && !path.includes('/admin/login')) {
    const admin = JSON.parse(localStorage.getItem('adminUser') || 'null');
    if (!admin) {
      window.location.href = '../admin/login.html';
    }
  }
});
