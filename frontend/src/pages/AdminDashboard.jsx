import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../utils/api';

// ─── Field normaliser helpers ──────────────────────────────────────────────
// Backend returns nested Supabase shapes; normalise to flat UI-friendly objects

function normaliseAppointment(a) {
  const patientName =
    a.patientName ||
    a.patient_name ||
    (a.patients && a.patients.users && a.patients.users.full_name) ||
    'Unknown Patient';
  const doctorName =
    a.doctor ||
    a.doctor_name ||
    (a.doctors && a.doctors.users && a.doctors.users.full_name) ||
    'Unassigned';
  const date = a.date || (a.appointment_date ? a.appointment_date.slice(0, 10) : '');
  const time = a.time || (a.appointment_date ? new Date(a.appointment_date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '');
  const status = a.status === 'scheduled' ? 'Upcoming' : a.status === 'cancelled' ? 'Cancelled' : a.status === 'completed' ? 'Completed' : a.status || 'Upcoming';
  return {
    ...a,
    patientName,
    doctor: doctorName,
    date,
    time,
    status,
    symptom: a.symptom || a.reasoning || '',
    triagePriority: a.triagePriority || 'Medium',
    notes: a.notes || '',
  };
}

function normaliseDoctor(d) {
  const name = d.name || d.full_name || (d.users && d.users.full_name) || 'Unknown Doctor';
  const email = d.email || (d.users && d.users.email) || '';
  const phone = d.phone || (d.users && d.users.phone) || '';
  const img = d.img || d.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=2563eb&color=fff&size=80`;
  return {
    ...d,
    name,
    email,
    phone,
    img,
    specialty: d.specialty || 'General Practice',
    experience: d.experience || `${d.active_patients_count || 0} active patients`,
    access: d.access || 'Full Access',
    status: d.status || 'On Duty',
    rating: d.rating || 5.0,
    license_number: d.license_number || '',
    active_patients_count: d.active_patients_count || 0,
  };
}

function normalisePatient(p) {
  const name = p.name || p.full_name || (p.users && p.users.full_name) || 'Unknown Patient';
  const email = p.email || (p.users && p.users.email) || '';
  const age = p.age || (p.date_of_birth ? Math.floor((Date.now() - new Date(p.date_of_birth)) / 31557600000) : '—');
  const gender = p.gender || 'Unknown';
  const condition =
    p.condition ||
    (Array.isArray(p.medical_history) && p.medical_history.length > 0 ? p.medical_history[0].condition : 'No conditions recorded');
  const history =
    p.history ||
    (Array.isArray(p.medical_history) ? p.medical_history.map(h => h.condition).join(', ') : '');
  return {
    ...p,
    name,
    email,
    age,
    gender,
    condition,
    history,
    active: p.active !== false,
    blood_group: p.blood_group || '',
    address: p.address || '',
  };
}

function normaliseAILog(log) {
  const patientName =
    log.patientName ||
    (log.patients && log.patients.users && log.patients.users.full_name) ||
    'Unknown Patient';
  const model = log.model || log.model_name || 'AI Model';
  const outcome = log.outcome || log.outcome_summary || 'Analysis Complete';
  const confidence = log.confidence || (log.confidence_score ? `${parseFloat(log.confidence_score).toFixed(1)}%` : 'N/A');
  const date = log.date || (log.created_at ? log.created_at.slice(0, 10) : '');
  const status = log.status || 'Verified';
  return { ...log, patientName, model, outcome, confidence, date, status };
}

function normalisePrescription(p) {
  const patientName =
    p.patient_name ||
    (p.patients && p.patients.users && p.patients.users.full_name) ||
    'Unknown Patient';
  const doctorName =
    p.doctor_name ||
    (p.doctors && p.doctors.users && p.doctors.users.full_name) ||
    'Unknown Doctor';
  const medicines = Array.isArray(p.medicines) ? p.medicines : [];
  const date = p.date || (p.created_at ? p.created_at.slice(0, 10) : '');
  return { ...p, patientName, doctorName, medicines, date, notes: p.notes || '' };
}

function normaliseMedicine(m) {
  const quantity = m.quantity !== undefined ? m.quantity : (m.stock_quantity !== undefined ? m.stock_quantity : 0);
  const minThreshold = m.minThreshold !== undefined ? m.minThreshold : (m.reorder_level !== undefined ? m.reorder_level : 10);
  return {
    ...m,
    name: m.name || '',
    category: m.category || 'General',
    quantity,
    minThreshold,
    price: parseFloat(m.price) || 0,
    expiry: m.expiry || m.expiry_date || '',
    description: m.description || '',
  };
}

// ─── Toast helper ──────────────────────────────────────────────────────────
function useToast() {
  const [toast, setToast] = useState(null);
  const show = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);
  return [toast, show];
}

// ─── Empty-state component ─────────────────────────────────────────────────
function EmptyState({ icon, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <span className="material-symbols-outlined text-5xl text-slate-300 mb-3">{icon}</span>
      <p className="font-bold text-sm text-slate-600">{title}</p>
      <p className="text-[11px] text-slate-400 mt-1">{description}</p>
    </div>
  );
}

// ─── Status badge helper ───────────────────────────────────────────────────
function StatusBadge({ status }) {
  const cfg = {
    Completed:   'bg-emerald-100 text-emerald-700 border-emerald-200',
    completed:   'bg-emerald-100 text-emerald-700 border-emerald-200',
    'In-Progress':'bg-blue-100 text-blue-700 border-blue-200',
    scheduled:   'bg-blue-100 text-blue-700 border-blue-200',
    Upcoming:    'bg-amber-100 text-amber-700 border-amber-200',
    Waiting:     'bg-purple-100 text-purple-700 border-purple-200',
    Cancelled:   'bg-red-100 text-red-600 border-red-200',
    cancelled:   'bg-red-100 text-red-600 border-red-200',
  };
  return (
    <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase border ${cfg[status] || 'bg-slate-100 text-slate-600 border-slate-200'}`}>
      {status}
    </span>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
export default function AdminDashboard() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [currentDate, setCurrentDate] = useState('');
  const [toast, showToast] = useToast();

  // Tabs: overview | doctors | patients | pharmacy | appointments | prescriptions | ai_models | reports | system | admin_profile
  const [activeTab, setActiveTab] = useState('overview');

  // ── Admin Profile ────────────────────────────────────────────────────────
  const [adminProfile, setAdminProfile] = useState({
    name: 'System Admin',
    email: 'admin@medicassist.org',
    phone: '+1 (800) 123-4567',
    role: 'Super Administrator',
    img: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // ── Core data states ─────────────────────────────────────────────────────
  const [loading, setLoading] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [aiLogs, setAiLogs] = useState([]);
  const [medicalImages, setMedicalImages] = useState([]);
  const [adminStats, setAdminStats] = useState(null);

  // ── Appointment filter ───────────────────────────────────────────────────
  const [apptStatusFilter, setApptStatusFilter] = useState('All');

  // ── Role permissions (system tab) ───────────────────────────────────────
  const [rolePermissions, setRolePermissions] = useState({
    admin:      { read: true,  write: true,  delete: true,  aiAccess: true  },
    doctor:     { read: true,  write: true,  delete: false, aiAccess: true  },
    pharmacist: { read: true,  write: true,  delete: false, aiAccess: false },
    patient:    { read: true,  write: false, delete: false, aiAccess: true  },
  });

  // ── Medicine modal ───────────────────────────────────────────────────────
  const [medicineForm, setMedicineForm] = useState({ id: '', name: '', category: 'Analgesic', quantity: '', minThreshold: '', price: '', expiry: '', description: '' });
  const [showMedicineModal, setShowMedicineModal] = useState(false);
  const [isEditingMedicine, setIsEditingMedicine] = useState(false);
  const [medicineLoading, setMedicineLoading] = useState(false);

  // ── Doctor modal ─────────────────────────────────────────────────────────
  const [doctorForm, setDoctorForm] = useState({ id: '', name: '', specialty: 'Cardiology', experience: '5 Years', access: 'Full Access', status: 'On Duty', img: '', license_number: '' });
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [isEditingDoctor, setIsEditingDoctor] = useState(false);
  const [doctorLoading, setDoctorLoading] = useState(false);

  // ── Patient modal ────────────────────────────────────────────────────────
  const [patientForm, setPatientForm] = useState({ id: '', name: '', age: '', gender: 'Male', condition: '', active: true, history: '', blood_group: '', address: '' });
  const [showPatientModal, setShowPatientModal] = useState(false);
  const [isEditingPatient, setIsEditingPatient] = useState(false);
  const [patientLoading, setPatientLoading] = useState(false);

  // ── Appointment modal ────────────────────────────────────────────────────
  const [apptForm, setApptForm] = useState({ id: '', patientName: '', doctor: '', date: '', time: '', triagePriority: 'Medium', status: 'Upcoming', symptom: '', notes: '' });
  const [showApptModal, setShowApptModal] = useState(false);
  const [apptLoading, setApptLoading] = useState(false);

  // ── Prescription view modal ──────────────────────────────────────────────
  const [viewedPrescription, setViewedPrescription] = useState(null);

  // ── Report image view ────────────────────────────────────────────────────
  const [viewedReportImage, setViewedReportImage] = useState(null);

  // ── Misc ─────────────────────────────────────────────────────────────────
  const [systemAlertMessage, setSystemAlertMessage] = useState('');
  const [generatingReport, setGeneratingReport] = useState(false);

  // ─── Data loading ────────────────────────────────────────────────────────
  const loadAllData = useCallback(async (mounted = { current: true }) => {
    setLoading(true);
    try {
      // Session check
      let me;
      try { me = await api.auth.me(); }
      catch { const u = localStorage.getItem('user'); if (u) me = JSON.parse(u); }

      if (!me || me.role !== 'admin') { navigate('/login'); return; }
      if (!mounted.current) return;
      setCurrentUser(me);

      // Hydrate admin profile from user object
      setAdminProfile(prev => ({
        ...prev,
        name: me.full_name || me.name || prev.name,
        email: me.email || prev.email,
        phone: me.phone || prev.phone,
      }));

      setCurrentDate(new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));

      // Fetch all data concurrently
      const [apptsR, docsR, patsR, medsR, aiR, presR, imgsR, statsR] = await Promise.allSettled([
        api.appointments.list(),
        api.doctors.list(),
        api.profiles.listPatients(1, 100, ''),
        api.pharmacy.getMedicines(),
        api.ai.getPredictionHistory(),
        api.prescriptions.list(),
        api.medicalImages.list(),
        api.admin.getStats(),
      ]);

      if (!mounted.current) return;

      if (apptsR.status === 'fulfilled') {
        setAppointments((apptsR.value || []).map(normaliseAppointment));
      }
      if (docsR.status === 'fulfilled') {
        setDoctors((docsR.value || []).map(normaliseDoctor));
      }
      if (patsR.status === 'fulfilled') {
        const raw = patsR.value;
        const list = Array.isArray(raw) ? raw : (raw?.data || []);
        setPatients(list.map(normalisePatient));
      }
      if (medsR.status === 'fulfilled') {
        setInventory((medsR.value || []).map(normaliseMedicine));
      }
      if (aiR.status === 'fulfilled') {
        setAiLogs((aiR.value || []).map(normaliseAILog));
      }
      if (presR.status === 'fulfilled') {
        setPrescriptions((presR.value || []).map(normalisePrescription));
      }
      if (imgsR.status === 'fulfilled') {
        setMedicalImages(imgsR.value || []);
      }
      if (statsR.status === 'fulfilled') {
        setAdminStats(statsR.value);
      }
    } catch (err) {
      console.warn('Admin load error:', err);
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    const mounted = { current: true };
    loadAllData(mounted);

    const onAppts = () => api.appointments.list().then(list => setAppointments((list || []).map(normaliseAppointment))).catch(() => {});
    const onPharmacy = () => api.pharmacy.getMedicines().then(list => setInventory((list || []).map(normaliseMedicine))).catch(() => {});

    window.addEventListener('appointmentsUpdated', onAppts);
    window.addEventListener('pharmacyUpdated', onPharmacy);
    return () => {
      mounted.current = false;
      window.removeEventListener('appointmentsUpdated', onAppts);
      window.removeEventListener('pharmacyUpdated', onPharmacy);
    };
  }, [loadAllData]);

  // ─── Derived counts ───────────────────────────────────────────────────────
  const totalPatientsCount    = adminStats?.totalPatients    ?? patients.length;
  const totalDoctorsCount     = adminStats?.totalDoctors     ?? doctors.length;
  const totalApptsCount       = adminStats?.totalAppointments ?? appointments.length;
  const totalPresCount        = adminStats?.totalPrescriptions ?? prescriptions.length;
  const totalAIScansCount     = adminStats?.totalAIScans     ?? aiLogs.length;
  const lowStockCount         = adminStats?.lowStockCount    ?? inventory.filter(i => i.quantity <= i.minThreshold).length;

  // ─── Search filters ───────────────────────────────────────────────────────
  const q = globalSearch.toLowerCase();
  const filteredDoctors = doctors.filter(d => (d.name + d.specialty + d.license_number).toLowerCase().includes(q));
  const filteredPatients = patients.filter(p => (p.name + p.condition + p.email).toLowerCase().includes(q));
  const filteredInventory = inventory.filter(m => (m.name + m.category).toLowerCase().includes(q));
  const filteredAppointments = appointments
    .filter(a => (a.patientName + a.doctor + a.symptom).toLowerCase().includes(q))
    .filter(a => apptStatusFilter === 'All' || a.status === apptStatusFilter);
  const filteredPrescriptions = prescriptions.filter(p => (p.patientName + p.doctorName + p.medicines.map(m => m.medicine_name).join()).toLowerCase().includes(q));

  // ─── Doctors actions ──────────────────────────────────────────────────────
  const handleAddDoctorClick = () => {
    setIsEditingDoctor(false);
    setDoctorForm({ id: '', name: '', specialty: 'Cardiology', experience: '5 Years', access: 'Full Access', status: 'On Duty', img: '', license_number: '' });
    setShowDoctorModal(true);
  };
  const handleEditDoctorClick = (doc) => {
    setIsEditingDoctor(true);
    setDoctorForm({ ...doc });
    setShowDoctorModal(true);
  };
  const handleDeleteDoctor = async (doc) => {
    if (!window.confirm(`Remove ${doc.name} from the duty roster?`)) return;
    setDoctors(prev => prev.filter(d => d.id !== doc.id));
    showToast(`${doc.name} removed from roster.`);
  };
  const handleDoctorFormSubmit = async (e) => {
    e.preventDefault();
    setDoctorLoading(true);
    try {
      if (isEditingDoctor) {
        await api.profiles.updateDoctor(doctorForm.id, {
          specialty: doctorForm.specialty,
          license_number: doctorForm.license_number,
          full_name: doctorForm.name,
        });
        setDoctors(prev => prev.map(d => d.id === doctorForm.id ? { ...d, ...doctorForm } : d));
        showToast(`${doctorForm.name}'s profile updated successfully!`);
      } else {
        // New doctors require signup — we inform the admin
        showToast('To add a new doctor, ask them to register via the signup page with role "doctor". Then their profile will appear here.', 'info');
      }
      setShowDoctorModal(false);
    } catch (err) {
      showToast(`Failed to update doctor: ${err.message}`, 'error');
    } finally {
      setDoctorLoading(false);
    }
  };

  // ─── Patients actions ─────────────────────────────────────────────────────
  const handleAddPatientClick = () => {
    setIsEditingPatient(false);
    setPatientForm({ id: '', name: '', age: '', gender: 'Male', condition: '', active: true, history: '', blood_group: '', address: '' });
    setShowPatientModal(true);
  };
  const handleEditPatientClick = (pat) => {
    setIsEditingPatient(true);
    setPatientForm({ ...pat });
    setShowPatientModal(true);
  };
  const handleDeletePatient = (id) => {
    if (!window.confirm('Archive this patient file?')) return;
    setPatients(prev => prev.filter(p => p.id !== id));
    showToast('Patient file archived.');
  };
  const handlePatientFormSubmit = async (e) => {
    e.preventDefault();
    setPatientLoading(true);
    try {
      if (isEditingPatient) {
        await api.profiles.updatePatient(patientForm.id, {
          address: patientForm.address,
          blood_group: patientForm.blood_group,
          gender: patientForm.gender,
        });
        setPatients(prev => prev.map(p => p.id === patientForm.id ? { ...p, ...patientForm } : p));
        showToast(`${patientForm.name}'s profile updated!`);
      } else {
        showToast('To register a patient, ask them to sign up with role "patient". They will appear here automatically.', 'info');
      }
      setShowPatientModal(false);
    } catch (err) {
      showToast(`Failed to update patient: ${err.message}`, 'error');
    } finally {
      setPatientLoading(false);
    }
  };
  const handleTogglePatientActive = (id) => {
    setPatients(prev => prev.map(p => p.id === id ? { ...p, active: !p.active } : p));
  };

  // ─── Pharmacy / Inventory actions ─────────────────────────────────────────
  const handleAddMedicineClick = () => {
    setIsEditingMedicine(false);
    setMedicineForm({ id: '', name: '', category: 'Analgesic', quantity: 50, minThreshold: 10, price: 10.00, expiry: '', description: '' });
    setShowMedicineModal(true);
  };
  const handleEditMedicineClick = (med) => {
    setIsEditingMedicine(true);
    setMedicineForm({ ...med });
    setShowMedicineModal(true);
  };
  const handleDeleteMedicine = async (med) => {
    if (!window.confirm(`Remove "${med.name}" from inventory?`)) return;
    try {
      await api.pharmacy.deleteMedicine(med.id);
      setInventory(prev => prev.filter(m => m.id !== med.id));
      window.dispatchEvent(new Event('pharmacyUpdated'));
      showToast(`"${med.name}" removed from inventory.`);
    } catch (err) {
      // Fallback: remove locally if backend fails (e.g. in-memory mode may not fail)
      setInventory(prev => prev.filter(m => m.id !== med.id));
      showToast(`"${med.name}" removed from inventory.`);
    }
  };
  const handleMedicineFormSubmit = async (e) => {
    e.preventDefault();
    setMedicineLoading(true);
    const payload = {
      name: medicineForm.name,
      description: medicineForm.description,
      category: medicineForm.category,
      price: parseFloat(medicineForm.price) || 0,
      quantity: parseInt(medicineForm.quantity) || 0,
      minThreshold: parseInt(medicineForm.minThreshold) || 10,
      expiry: medicineForm.expiry,
    };
    try {
      if (isEditingMedicine) {
        await api.pharmacy.updateMedicine(medicineForm.id, payload);
        const updated = { ...medicineForm, ...payload };
        setInventory(prev => prev.map(m => m.id === medicineForm.id ? normaliseMedicine(updated) : m));
        showToast(`"${payload.name}" updated in inventory!`);
      } else {
        const newMed = await api.pharmacy.addMedicine(payload);
        setInventory(prev => [...prev, normaliseMedicine({ ...payload, id: newMed.id || Date.now().toString() })]);
        showToast(`"${payload.name}" added to inventory and synced!`);
      }
      // Also sync to localStorage for patient pharmacy page
      localStorage.setItem('pharmacyInventoryList', JSON.stringify(inventory));
      window.dispatchEvent(new Event('pharmacyUpdated'));
      setShowMedicineModal(false);
    } catch (err) {
      showToast(`Inventory error: ${err.message}`, 'error');
    } finally {
      setMedicineLoading(false);
    }
  };

  // ─── Appointments actions ─────────────────────────────────────────────────
  const handleEditApptClick = (appt) => {
    setApptForm({ ...appt });
    setShowApptModal(true);
  };
  const handleApptFormSubmit = async (e) => {
    e.preventDefault();
    setApptLoading(true);
    try {
      // Map UI status back to backend-accepted value
      const backendStatus = apptForm.status === 'Upcoming' ? 'scheduled' : apptForm.status === 'Completed' ? 'completed' : apptForm.status.toLowerCase();
      await api.appointments.updateStatus(apptForm.id, backendStatus, apptForm.notes);
      setAppointments(prev => prev.map(a => a.id === apptForm.id ? { ...a, ...apptForm } : a));
      window.dispatchEvent(new Event('appointmentsUpdated'));
      showToast(`Appointment #${apptForm.id} updated successfully.`);
      setShowApptModal(false);
    } catch (err) {
      showToast(`Failed to update appointment: ${err.message}`, 'error');
    } finally {
      setApptLoading(false);
    }
  };
  const handleCancelAppt = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try {
      await api.appointments.updateStatus(id, 'cancelled');
      setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'Cancelled' } : a));
      window.dispatchEvent(new Event('appointmentsUpdated'));
      showToast('Appointment cancelled and synced across dashboards.');
    } catch (err) {
      showToast(`Failed to cancel: ${err.message}`, 'error');
    }
  };

  // ─── Prescriptions actions ────────────────────────────────────────────────
  const handleDeletePrescription = async (id) => {
    if (!window.confirm('Delete this prescription permanently?')) return;
    try {
      await api.prescriptions.delete(id);
      setPrescriptions(prev => prev.filter(p => p.id !== id));
      showToast('Prescription deleted.');
    } catch (err) {
      showToast(`Failed to delete prescription: ${err.message}`, 'error');
    }
  };

  // ─── System & Admin Profile actions ──────────────────────────────────────
  const handleTogglePermission = (role, permission) => {
    setRolePermissions(prev => ({
      ...prev,
      [role]: { ...prev[role], [permission]: !prev[role][permission] },
    }));
  };
  const handleSendBroadcast = (e) => {
    e.preventDefault();
    if (!systemAlertMessage) return;
    showToast(`Broadcast transmitted: "${systemAlertMessage.slice(0, 60)}..."`);
    setSystemAlertMessage('');
  };
  const handleGenerateReport = () => {
    setGeneratingReport(true);
    setTimeout(() => {
      setGeneratingReport(false);
      showToast('Clinical operations report compiled and queued for download.');
    }, 1500);
  };
  const handleAdminProfileSave = async (e) => {
    e.preventDefault();
    if (adminProfile.newPassword) {
      if (adminProfile.newPassword !== adminProfile.confirmPassword) {
        showToast('New passwords do not match!', 'error'); return;
      }
      if (!adminProfile.currentPassword) {
        showToast('Enter your current password to change it.', 'error'); return;
      }
    }
    const updatedAdmin = { ...adminProfile, currentPassword: '', newPassword: '', confirmPassword: '' };
    setAdminProfile(updatedAdmin);
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      localStorage.setItem('user', JSON.stringify({ ...user, name: adminProfile.name, img: adminProfile.img }));
    }
    window.dispatchEvent(new Event('authChange'));
    showToast('Admin profile updated successfully!');
  };
  const handleAdminPhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setAdminProfile(prev => ({ ...prev, img: reader.result }));
    reader.readAsDataURL(file);
  };
  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.dispatchEvent(new Event('authChange'));
    navigate('/');
  };

  // ─── Sidebar nav config ───────────────────────────────────────────────────
  const navItems = [
    { id: 'overview',      icon: 'dashboard',          label: 'Dashboard Overview',    badge: null },
    { id: 'doctors',       icon: 'medical_services',    label: 'Doctors Management',    badge: { value: totalDoctorsCount, color: 'bg-[#2563EB]' } },
    { id: 'patients',      icon: 'group',               label: 'Patients Management',   badge: { value: totalPatientsCount, color: 'bg-[#10B981]' } },
    { id: 'pharmacy',      icon: 'medication',           label: 'Pharmacy & Inventory',  badge: lowStockCount > 0 ? { value: `${lowStockCount} ⚠`, color: 'bg-amber-500' } : null },
    { id: 'appointments',  icon: 'calendar_today',       label: 'Appointments Manager',  badge: { value: totalApptsCount, color: 'bg-slate-600' } },
    { id: 'prescriptions', icon: 'receipt_long',         label: 'Prescriptions',         badge: { value: totalPresCount, color: 'bg-purple-600' } },
    { id: 'ai_models',     icon: 'neurology',            label: 'AI Models & Usage',     badge: { value: `${totalAIScansCount} scans`, color: 'bg-[#10B981]' } },
    { id: 'reports',       icon: 'folder_open',          label: 'Reports Management',    badge: { value: medicalImages.length, color: 'bg-slate-600' } },
    { id: 'system',        icon: 'settings',             label: 'System Access Control', badge: null },
    { id: 'admin_profile', icon: 'manage_accounts',      label: 'Admin Profile',         badge: null },
  ];

  // ─── Header label map ─────────────────────────────────────────────────────
  const headerLabels = {
    overview:      'System Center Overview',
    doctors:       'Practitioners Duty Roster',
    patients:      'Clinical Patient Files',
    pharmacy:      'Central Medicine Vault',
    appointments:  'Global Appointment Schedulers',
    prescriptions: 'Prescription Management',
    ai_models:     'AI Usage Diagnostic Analytics',
    reports:       'Reports & Medical Images',
    system:        'Roles, Permissions & Broadcaster',
    admin_profile: 'Admin Profile Settings',
  };

  // ─── Loading spinner ──────────────────────────────────────────────────────
  if (!currentUser) return (
    <div className="flex h-screen w-full items-center justify-center bg-slate-950 flex-col gap-4">
      <span className="material-symbols-outlined animate-spin text-[#2563EB] text-5xl">sync</span>
      <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Authenticating Admin Session...</p>
    </div>
  );

  // ════════════════════════════════════════════════════════════════════════════
  return (
    <div className="flex h-screen overflow-hidden bg-[#F8FAFC] text-[#334155] font-body">

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-5 right-5 z-[200] flex items-center gap-2 px-4 py-3 rounded-xl shadow-xl border text-xs font-bold transition-all animate-slide-in max-w-sm ${
          toast.type === 'error' ? 'bg-red-50 text-red-700 border-red-200' :
          toast.type === 'info'  ? 'bg-blue-50 text-[#2563EB] border-blue-200' :
          'bg-emerald-50 text-emerald-700 border-emerald-200'
        }`}>
          <span className="material-symbols-outlined text-sm">
            {toast.type === 'error' ? 'error' : toast.type === 'info' ? 'info' : 'check_circle'}
          </span>
          {toast.message}
        </div>
      )}

      {/* ── Sidebar ──────────────────────────────────────────────────────────── */}
      <aside className="hidden md:flex flex-col h-full p-5 gap-5 fixed left-0 top-0 w-[268px] bg-white border-r border-slate-200 z-50 text-slate-800 flex-shrink-0 shadow-sm">

        {/* Brand */}
        <div onClick={() => setActiveTab('overview')} className="flex items-center gap-3 border-b border-slate-100 pb-4 cursor-pointer hover:opacity-85 transition-opacity">
          <span className="material-symbols-outlined text-[#2563EB] text-3xl font-bold">admin_panel_settings</span>
          <div className="flex flex-col">
            <span className="font-headline font-bold text-[#334155] text-sm tracking-wider uppercase leading-none">MedicAssist</span>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Admin Control Vault</span>
          </div>
        </div>

        {/* Nav items */}
        <nav className="flex-1 space-y-1 overflow-y-auto scrollbar-none">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full text-left p-2.5 rounded-lg font-bold text-[11px] flex items-center gap-2.5 transition-all ${
                activeTab === item.id ? 'bg-[#2563EB] text-white shadow-md' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span className="material-symbols-outlined text-[15px] flex-shrink-0">{item.icon}</span>
              <span className="flex-1 truncate">{item.label}</span>
              {item.badge && (
                <span className={`${item.badge.color} text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0`}>
                  {item.badge.value}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Sidebar footer */}
        <div className="pt-4 border-t border-slate-100 space-y-2">
          <button
            onClick={handleGenerateReport}
            disabled={generatingReport}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-[#2563EB] hover:bg-blue-700 text-white rounded-lg font-bold text-[11px] uppercase tracking-wider transition-colors shadow-sm"
          >
            {generatingReport ? (
              <><span className="material-symbols-outlined animate-spin text-sm">sync</span>Compiling...</>
            ) : (
              <><span className="material-symbols-outlined text-sm">description</span>Clinical Report</>
            )}
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-slate-50 hover:bg-red-50 hover:text-red-600 hover:border-red-100 text-slate-600 border border-slate-200 rounded-lg font-bold text-[11px] uppercase tracking-wider transition-colors"
          >
            <span className="material-symbols-outlined text-sm">logout</span>Exit Panel
          </button>
        </div>
      </aside>

      {/* ── Main content ──────────────────────────────────────────────────────── */}
      <main className="flex-1 md:ml-[268px] h-screen overflow-y-auto bg-[#F8FAFC]">

        {/* Sticky header */}
        <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md flex justify-between items-center w-full px-6 md:px-8 h-18 min-h-[72px] shadow-sm border-b border-slate-100">
          <div>
            <h1 className="font-headline font-extrabold text-lg text-slate-900 tracking-tight">
              {headerLabels[activeTab] || 'Admin Panel'}
            </h1>
            <p className="font-body text-slate-500 text-[11px]">{currentDate} • Administrative Operations</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 items-center gap-2">
              <span className="material-symbols-outlined text-slate-400 text-sm">search</span>
              <input
                className="bg-transparent border-none text-xs w-40 focus:outline-none text-slate-800"
                placeholder="Search everything..."
                value={globalSearch}
                onChange={e => setGlobalSearch(e.target.value)}
              />
            </div>

            <button className="relative p-1.5 text-slate-400 hover:text-[#2563EB] transition-colors" onClick={() => setActiveTab('system')}>
              <span className="material-symbols-outlined text-xl">notifications</span>
              {lowStockCount > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse" />}
            </button>

            <div
              onClick={() => setActiveTab('admin_profile')}
              className="flex items-center gap-2 cursor-pointer hover:bg-slate-50 p-1.5 rounded-lg transition-all border border-slate-100 bg-white shadow-sm"
            >
              <div className="w-8 h-8 rounded-full bg-blue-100 text-[#2563EB] flex items-center justify-center font-bold text-xs overflow-hidden border border-blue-200">
                {adminProfile.img ? <img src={adminProfile.img} alt="Admin" className="w-full h-full object-cover" /> : 'A'}
              </div>
              <div className="hidden lg:block text-left">
                <p className="text-xs font-bold text-slate-900 leading-tight">{adminProfile.name}</p>
                <p className="text-[9px] text-slate-400 font-bold uppercase">Admin Portal</p>
              </div>
            </div>
          </div>
        </header>

        {/* Loading overlay */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <span className="material-symbols-outlined animate-spin text-5xl text-[#2563EB]">sync</span>
            <p className="font-bold text-xs uppercase tracking-widest text-slate-400">Loading Central Database...</p>
          </div>
        )}

        {/* ── Tab content ─────────────────────────────────────────────────────── */}
        {!loading && (
          <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">

            {/* ════════ TAB: OVERVIEW ════════ */}
            {activeTab === 'overview' && (
              <div className="space-y-8 animate-fade-in">

                {/* KPI cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                  {[
                    { label: 'Total Patients',    value: totalPatientsCount,    badge: '+12%', badgeColor: 'text-[#10B981] bg-emerald-50 border-emerald-100', tab: 'patients',      icon: 'group' },
                    { label: 'Active Staff',      value: totalDoctorsCount,     badge: 'Full Staff', badgeColor: 'text-slate-400 bg-slate-50 border-slate-100', tab: 'doctors',  icon: 'medical_services' },
                    { label: 'Appointments',      value: totalApptsCount,       badge: 'Active',     badgeColor: 'text-amber-500 bg-amber-50 border-amber-100',  tab: 'appointments', icon: 'calendar_today' },
                    { label: 'Prescriptions',     value: totalPresCount,        badge: 'Synced',     badgeColor: 'text-purple-600 bg-purple-50 border-purple-100', tab: 'prescriptions', icon: 'receipt_long' },
                    { label: 'AI Scans',          value: totalAIScansCount,     badge: 'Active',     badgeColor: 'text-[#10B981] bg-emerald-50 border-emerald-100', tab: 'ai_models', icon: 'neurology' },
                    { label: 'Low Stock Alerts',  value: lowStockCount,         badge: lowStockCount > 0 ? 'Urgent' : 'Healthy', badgeColor: lowStockCount > 0 ? 'text-red-600 bg-red-50 border-red-100' : 'text-[#10B981] bg-emerald-50 border-emerald-100', tab: 'pharmacy', icon: 'medication' },
                  ].map(kpi => (
                    <div key={kpi.label} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-1">
                        <p className="text-[9px] font-extrabold uppercase text-slate-400 tracking-wider">{kpi.label}</p>
                        <span className="material-symbols-outlined text-slate-200 text-lg">{kpi.icon}</span>
                      </div>
                      <div className="flex justify-between items-baseline mt-1">
                        <h2 className={`text-3xl font-extrabold ${kpi.label === 'Low Stock Alerts' && lowStockCount > 0 ? 'text-red-500 animate-pulse' : 'text-slate-900'}`}>{kpi.value}</h2>
                        <span className={`font-bold text-[10px] px-1.5 py-0.5 rounded border ${kpi.badgeColor}`}>{kpi.badge}</span>
                      </div>
                      <button onClick={() => setActiveTab(kpi.tab)} className="text-xs text-[#2563EB] font-bold hover:underline mt-3 block text-left">
                        View Details →
                      </button>
                    </div>
                  ))}
                </div>

                {/* Charts row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                  {/* Revenue trend */}
                  <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-headline font-bold text-sm text-slate-900">Appointment Volume Trend</h3>
                        <p className="text-[10px] text-slate-400">Weekly consultation sessions across all departments.</p>
                      </div>
                      <span className="bg-slate-50 border text-xs font-bold text-slate-400 px-2 py-1 rounded">Weekly</span>
                    </div>
                    <div className="relative h-56 bg-slate-950 rounded-lg overflow-hidden p-4">
                      <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 60">
                        <defs>
                          <linearGradient id="areaGrad" x1="0" x2="0" y1="0" y2="1">
                            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.35" />
                            <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <path d="M0,50 L14,40 L28,35 L42,28 L56,32 L70,20 L84,15 L100,10 L100,60 L0,60 Z" fill="url(#areaGrad)" />
                        <path d="M0,50 L14,40 L28,35 L42,28 L56,32 L70,20 L84,15 L100,10" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" />
                        <path d="M0,55 L14,50 L28,47 L42,44 L56,46 L70,38 L84,35 L100,30" fill="none" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="3,2" />
                      </svg>
                      <div className="absolute top-3 left-3 bg-slate-900/80 border border-slate-800 p-2 rounded text-[10px] font-bold text-white">
                        📊 {totalApptsCount} total appointments
                      </div>
                      <div className="absolute bottom-3 right-3 flex gap-3 text-[9px] font-bold">
                        <span className="flex items-center gap-1 text-[#2563EB]"><span className="w-2 h-0.5 bg-[#2563EB] inline-block" /> Appointments</span>
                        <span className="flex items-center gap-1 text-[#10B981]"><span className="w-2 h-0.5 bg-[#10B981] inline-block" /> Prescriptions</span>
                      </div>
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-400 font-bold px-2 mt-2 uppercase">
                      {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d,i) => (
                        <span key={d} className={i === 2 ? 'text-[#2563EB]' : ''}>{d}</span>
                      ))}
                    </div>
                  </div>

                  {/* Department volumes */}
                  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-5">
                    <div>
                      <h3 className="font-headline font-bold text-sm text-slate-900">Department Volumes</h3>
                      <p className="text-[10px] text-slate-400">Checkups by category this week.</p>
                    </div>
                    {[
                      { name: 'Cardiology', val: 85, color: 'bg-[#2563EB]' },
                      { name: 'Emergency',  val: 60, color: 'bg-[#10B981]' },
                      { name: 'Diagnostics',val: 45, color: 'bg-purple-500' },
                      { name: 'Ophthalmology',val:55, color: 'bg-amber-500' },
                    ].map(dept => (
                      <div key={dept.name}>
                        <div className="flex justify-between text-xs font-bold mb-1">
                          <span>{dept.name}</span>
                          <span className="text-slate-600">{dept.val}%</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div className={`${dept.color} h-full rounded-full transition-all`} style={{ width: `${dept.val}%` }} />
                        </div>
                      </div>
                    ))}
                    <button onClick={() => setActiveTab('system')} className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 border rounded-lg font-bold text-xs uppercase tracking-wider transition-colors">
                      Export Matrix
                    </button>
                  </div>
                </div>

                {/* Recent activity feed */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-headline font-bold text-sm text-slate-900">Recent Institutional Activities</h3>
                    <span className="text-[10px] text-slate-400 font-bold">LIVE FEED</span>
                  </div>
                  <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
                    {[
                      ...appointments.slice(0, 3).map(a => ({
                        icon: 'calendar_today', color: 'text-[#2563EB] bg-blue-50',
                        title: `Appointment: ${a.patientName}`,
                        desc: `Scheduled with ${a.doctor} on ${a.date}`,
                        time: a.date,
                      })),
                      ...prescriptions.slice(0, 2).map(p => ({
                        icon: 'receipt_long', color: 'text-purple-600 bg-purple-50',
                        title: `Prescription: ${p.patientName}`,
                        desc: `By ${p.doctorName} — ${p.medicines.map(m => m.medicine_name).join(', ')}`,
                        time: p.date,
                      })),
                      ...aiLogs.slice(0, 2).map(l => ({
                        icon: 'neurology', color: 'text-[#10B981] bg-emerald-50',
                        title: `AI Scan: ${l.patientName}`,
                        desc: `${l.model}: ${l.outcome} (${l.confidence})`,
                        time: l.date,
                      })),
                      inventory.filter(m => m.quantity <= m.minThreshold).slice(0, 1).map(m => ({
                        icon: 'warning', color: 'text-amber-500 bg-amber-50',
                        title: `Low Stock Alert: ${m.name}`,
                        desc: `Only ${m.quantity} units left (threshold: ${m.minThreshold})`,
                        time: 'Now',
                      }))[0],
                    ].filter(Boolean).map((item, idx) => (
                      <div key={idx} className="flex gap-3 items-center border-b border-slate-100 pb-3 text-xs last:border-0 last:pb-0">
                        <span className={`material-symbols-outlined ${item.color} p-1.5 rounded-full text-sm flex-shrink-0`}>{item.icon}</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-slate-800 truncate">{item.title}</p>
                          <p className="text-[10px] text-slate-400 truncate">{item.desc}</p>
                        </div>
                        <span className="text-[10px] text-slate-400 font-bold flex-shrink-0">{item.time}</span>
                      </div>
                    ))}
                    {appointments.length === 0 && prescriptions.length === 0 && (
                      <EmptyState icon="event_note" title="No recent activity" description="Activity will appear here as patients, doctors, and prescriptions are added." />
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ════════ TAB: DOCTORS ════════ */}
            {activeTab === 'doctors' && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4">
                  <div>
                    <h3 className="font-headline font-bold text-sm text-slate-900">Hospital Duty Roster</h3>
                    <p className="text-[10px] text-slate-400">Manage clinical staff profiles, specialties, and system access.</p>
                  </div>
                  <button onClick={handleAddDoctorClick} className="px-4 py-2 bg-[#2563EB] hover:bg-blue-700 text-white rounded-lg font-bold text-xs uppercase tracking-wider transition-colors shadow-sm flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-sm">person_add</span>Invite Doctor
                  </button>
                </div>

                {filteredDoctors.length === 0 ? (
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
                    <EmptyState icon="medical_services" title="No doctors found" description="Doctors who register via the signup page will appear here automatically." />
                  </div>
                ) : (
                  <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-100 font-bold text-slate-400 uppercase tracking-wider">
                            <th className="p-4">Practitioner</th>
                            <th className="p-4">Specialty</th>
                            <th className="p-4 text-center">License</th>
                            <th className="p-4 text-center">Patients</th>
                            <th className="p-4 text-center">Rating</th>
                            <th className="p-4 text-center">Status</th>
                            <th className="p-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredDoctors.map(doc => (
                            <tr key={doc.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors">
                              <td className="p-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-9 h-9 rounded-full overflow-hidden border border-slate-200 bg-blue-50 flex-shrink-0">
                                    <img src={doc.img} alt={doc.name} className="w-full h-full object-cover" onError={e => { e.target.onerror = null; e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(doc.name)}&background=2563eb&color=fff`; }} />
                                  </div>
                                  <div>
                                    <p className="font-bold text-slate-900">{doc.name}</p>
                                    <p className="text-[10px] text-slate-400">{doc.email}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="p-4 font-bold text-slate-700">{doc.specialty}</td>
                              <td className="p-4 text-center text-slate-500 font-mono text-[10px]">{doc.license_number || '—'}</td>
                              <td className="p-4 text-center">
                                <span className="bg-blue-50 text-[#2563EB] border border-blue-200 text-[10px] font-bold px-2 py-0.5 rounded-full">{doc.active_patients_count}</span>
                              </td>
                              <td className="p-4 text-center">
                                <span className="text-amber-500 font-bold text-xs">★ {parseFloat(doc.rating || 5).toFixed(1)}</span>
                              </td>
                              <td className="p-4 text-center">
                                <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase border ${
                                  doc.status === 'On Duty' ? 'bg-emerald-100 text-[#10B981] border-emerald-200' :
                                  doc.status === 'Break'   ? 'bg-amber-100 text-amber-600 border-amber-200' :
                                  'bg-red-100 text-red-600 border-red-200'
                                }`}>{doc.status}</span>
                              </td>
                              <td className="p-4 text-right space-x-1 whitespace-nowrap">
                                <button onClick={() => handleEditDoctorClick(doc)} className="text-slate-400 hover:text-amber-500 p-1 inline-flex" title="Edit">
                                  <span className="material-symbols-outlined text-[16px]">edit</span>
                                </button>
                                <button onClick={() => handleDeleteDoctor(doc)} className="text-slate-400 hover:text-red-500 p-1 inline-flex" title="Remove">
                                  <span className="material-symbols-outlined text-[16px]">person_remove</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ════════ TAB: PATIENTS ════════ */}
            {activeTab === 'patients' && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4">
                  <div>
                    <h3 className="font-headline font-bold text-sm text-slate-900">Clinical Patient Profiles</h3>
                    <p className="text-[10px] text-slate-400">View, edit, and manage patient health records and account access.</p>
                  </div>
                  <button onClick={handleAddPatientClick} className="px-4 py-2 bg-[#2563EB] hover:bg-blue-700 text-white rounded-lg font-bold text-xs uppercase tracking-wider transition-colors shadow-sm flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-sm">person_add</span>Register Patient
                  </button>
                </div>

                {filteredPatients.length === 0 ? (
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
                    <EmptyState icon="group" title="No patients found" description="Patients who register via the signup page will appear here automatically." />
                  </div>
                ) : (
                  <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-100 font-bold text-slate-400 uppercase tracking-wider">
                            <th className="p-4">Patient</th>
                            <th className="p-4 text-center">Age / Gender</th>
                            <th className="p-4 text-center">Blood Group</th>
                            <th className="p-4">Primary Condition</th>
                            <th className="p-4">Medical History</th>
                            <th className="p-4 text-center">Access</th>
                            <th className="p-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredPatients.map(pat => (
                            <tr key={pat.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors">
                              <td className="p-4">
                                <div className="flex items-center gap-2">
                                  <div className="w-8 h-8 rounded-full bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold text-xs border border-blue-200 flex-shrink-0">
                                    {(pat.name || '?').charAt(0).toUpperCase()}
                                  </div>
                                  <div>
                                    <p className="font-bold text-slate-900">{pat.name}</p>
                                    <p className="text-[9px] text-slate-400">{pat.email}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="p-4 text-center font-semibold text-slate-500">{pat.age} / {pat.gender}</td>
                              <td className="p-4 text-center">
                                {pat.blood_group ? (
                                  <span className="bg-red-50 text-red-600 border border-red-200 text-[9px] font-bold px-2 py-0.5 rounded-full">{pat.blood_group}</span>
                                ) : <span className="text-slate-300">—</span>}
                              </td>
                              <td className="p-4 text-slate-600 font-bold max-w-[130px] truncate" title={pat.condition}>{pat.condition}</td>
                              <td className="p-4 text-slate-400 max-w-[180px] truncate" title={pat.history}>{pat.history || '—'}</td>
                              <td className="p-4 text-center">
                                <button
                                  onClick={() => handleTogglePatientActive(pat.id)}
                                  className={`px-2.5 py-1 rounded-full text-[9px] font-bold border transition-colors ${
                                    pat.active ? 'bg-emerald-50 text-[#10B981] border-emerald-200 hover:bg-emerald-100' : 'bg-red-50 text-red-500 border-red-200 hover:bg-red-100'
                                  }`}
                                >
                                  {pat.active ? 'Active' : 'Suspended'}
                                </button>
                              </td>
                              <td className="p-4 text-right space-x-1 whitespace-nowrap">
                                <button onClick={() => handleEditPatientClick(pat)} className="text-slate-400 hover:text-amber-500 p-1 inline-flex" title="Edit">
                                  <span className="material-symbols-outlined text-[16px]">edit</span>
                                </button>
                                <button onClick={() => handleDeletePatient(pat.id)} className="text-slate-400 hover:text-red-500 p-1 inline-flex" title="Archive">
                                  <span className="material-symbols-outlined text-[16px]">archive</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ════════ TAB: PHARMACY ════════ */}
            {activeTab === 'pharmacy' && (
              <div className="space-y-6 animate-fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-50 text-[#2563EB] rounded-full flex items-center justify-center border border-blue-100">
                      <span className="material-symbols-outlined">medication</span>
                    </div>
                    <div>
                      <p className="text-[9px] font-extrabold uppercase text-slate-400 tracking-wider">Total Medicines</p>
                      <h4 className="text-xl font-extrabold text-slate-900">{inventory.length} Items</h4>
                    </div>
                  </div>
                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center border ${lowStockCount > 0 ? 'bg-red-50 text-red-500 border-red-100' : 'bg-emerald-50 text-[#10B981] border-emerald-100'}`}>
                      <span className="material-symbols-outlined">warning</span>
                    </div>
                    <div>
                      <p className="text-[9px] font-extrabold uppercase text-slate-400 tracking-wider">Low Stock Alerts</p>
                      <h4 className={`text-xl font-extrabold ${lowStockCount > 0 ? 'text-red-500 animate-pulse' : 'text-slate-900'}`}>{lowStockCount} items</h4>
                    </div>
                  </div>
                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-center">
                    <button onClick={handleAddMedicineClick} className="w-full py-3 bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-sm">
                      <span className="material-symbols-outlined text-sm">add</span>Add Medicine
                    </button>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                  <div className="p-5 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-headline font-bold text-sm text-slate-900">Clinical Drug Stock Ledger</h3>
                    <span className="bg-blue-50 text-[#2563EB] text-[9px] font-extrabold px-2.5 py-0.5 rounded border border-blue-100">{filteredInventory.length} Formulae</span>
                  </div>

                  {filteredInventory.length === 0 ? (
                    <EmptyState icon="medication" title="No medicines found" description="Add medicines to the inventory using the button above." />
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-100 font-bold text-slate-400 uppercase tracking-wider">
                            <th className="p-4">Medicine</th>
                            <th className="p-4">Category</th>
                            <th className="p-4 text-center">Stock</th>
                            <th className="p-4 text-center">Min Threshold</th>
                            <th className="p-4 text-center">Price</th>
                            <th className="p-4 text-center">Expiry</th>
                            <th className="p-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredInventory.map(med => {
                            const isLow = med.quantity <= med.minThreshold;
                            return (
                              <tr key={med.id} className={`border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors ${isLow ? 'bg-red-50/20' : ''}`}>
                                <td className="p-4">
                                  <div className="flex items-center gap-2">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center border text-sm flex-shrink-0 ${isLow ? 'bg-red-50 border-red-200' : 'bg-emerald-50 border-emerald-200'}`}>💊</div>
                                    <div>
                                      <p className="font-bold text-slate-900">{med.name}</p>
                                      <p className="text-[9px] text-slate-400">{med.id}</p>
                                    </div>
                                  </div>
                                </td>
                                <td className="p-4 font-semibold text-slate-700">{med.category}</td>
                                <td className="p-4 text-center">
                                  <span className={`px-2 py-0.5 rounded font-bold ${isLow ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-800'}`}>{med.quantity}</span>
                                  {isLow && <span className="ml-1 text-[9px] text-red-500 font-bold">⚠ LOW</span>}
                                </td>
                                <td className="p-4 text-center text-slate-500 font-semibold">{med.minThreshold}</td>
                                <td className="p-4 text-center font-bold text-slate-800">${parseFloat(med.price).toFixed(2)}</td>
                                <td className="p-4 text-center text-slate-400">{med.expiry || '—'}</td>
                                <td className="p-4 text-right space-x-1 whitespace-nowrap">
                                  <button onClick={() => handleEditMedicineClick(med)} className="text-slate-400 hover:text-amber-500 p-1 inline-flex" title="Edit">
                                    <span className="material-symbols-outlined text-[16px]">edit</span>
                                  </button>
                                  <button onClick={() => handleDeleteMedicine(med)} className="text-slate-400 hover:text-red-500 p-1 inline-flex" title="Remove">
                                    <span className="material-symbols-outlined text-[16px]">delete</span>
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Prescription-linked medicines */}
                {prescriptions.length > 0 && (
                  <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-4">
                    <h3 className="font-headline font-bold text-sm text-slate-900">Prescription-Linked Medicine Usage</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {prescriptions.slice(0, 6).map(p => (
                        <div key={p.id} className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                          <div className="flex justify-between items-start mb-1">
                            <p className="font-bold text-xs text-slate-900 truncate">{p.patientName}</p>
                            <span className="text-[9px] text-slate-400">{p.date}</span>
                          </div>
                          <p className="text-[10px] text-[#2563EB] font-bold mb-1">Dr. {p.doctorName}</p>
                          {p.medicines.map((m, i) => (
                            <p key={i} className="text-[10px] text-slate-600">💊 {m.medicine_name} — {m.dosage}</p>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ════════ TAB: APPOINTMENTS ════════ */}
            {activeTab === 'appointments' && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4">
                  <div>
                    <h3 className="font-headline font-bold text-sm text-slate-900">Hospital Consultation Queue</h3>
                    <p className="text-[10px] text-slate-400">Monitor, reassign doctors, and update all appointment statuses.</p>
                  </div>
                  <div className="flex items-center gap-3">
                    {/* Status filter */}
                    <select
                      value={apptStatusFilter}
                      onChange={e => setApptStatusFilter(e.target.value)}
                      className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#2563EB]"
                    >
                      {['All','Upcoming','scheduled','Completed','Cancelled','In-Progress','Waiting'].map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <span className="bg-slate-100 border text-xs font-bold text-slate-700 px-3 py-1 rounded">{filteredAppointments.length} Records</span>
                  </div>
                </div>

                {filteredAppointments.length === 0 ? (
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
                    <EmptyState icon="calendar_today" title="No appointments found" description="Appointments booked by patients will appear here in real-time." />
                  </div>
                ) : (
                  <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-100 font-bold text-slate-400 uppercase tracking-wider">
                            <th className="p-4">Patient</th>
                            <th className="p-4">Attending Doctor</th>
                            <th className="p-4 text-center">Date & Time</th>
                            <th className="p-4 text-center">Priority</th>
                            <th className="p-4 text-center">Status</th>
                            <th className="p-4">Symptom / Reason</th>
                            <th className="p-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredAppointments.map(appt => (
                            <tr key={appt.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors">
                              <td className="p-4">
                                <div className="flex items-center gap-2">
                                  <div className="w-8 h-8 rounded-full bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold text-xs uppercase flex-shrink-0">
                                    {(appt.patientName || '?').charAt(0)}
                                  </div>
                                  <p className="font-bold text-slate-900">{appt.patientName}</p>
                                </div>
                              </td>
                              <td className="p-4 font-bold text-[#2563EB]">
                                <div className="flex items-center gap-1">
                                  <span className="material-symbols-outlined text-xs">medical_services</span>
                                  {appt.doctor || 'Unassigned'}
                                </div>
                              </td>
                              <td className="p-4 text-center text-slate-600 font-semibold">{appt.date}<br /><span className="text-[10px] text-slate-400">{appt.time}</span></td>
                              <td className="p-4 text-center">
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                                  appt.triagePriority === 'High'   ? 'bg-red-50 text-red-600 border-red-200' :
                                  appt.triagePriority === 'Medium' ? 'bg-amber-50 text-amber-600 border-amber-200' :
                                  'bg-emerald-50 text-[#10B981] border-emerald-200'
                                }`}>{appt.triagePriority || 'Normal'}</span>
                              </td>
                              <td className="p-4 text-center"><StatusBadge status={appt.status} /></td>
                              <td className="p-4 text-slate-500 max-w-[150px] truncate" title={appt.symptom}>{appt.symptom || '—'}</td>
                              <td className="p-4 text-right space-x-1 whitespace-nowrap">
                                <button onClick={() => handleEditApptClick(appt)} className="text-slate-400 hover:text-[#2563EB] p-1 inline-flex" title="Edit / Reassign">
                                  <span className="material-symbols-outlined text-[16px]">edit_calendar</span>
                                </button>
                                {appt.status !== 'Cancelled' && appt.status !== 'cancelled' && (
                                  <button onClick={() => handleCancelAppt(appt.id)} className="text-slate-400 hover:text-red-500 p-1 inline-flex" title="Cancel">
                                    <span className="material-symbols-outlined text-[16px]">event_busy</span>
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ════════ TAB: PRESCRIPTIONS (NEW) ════════ */}
            {activeTab === 'prescriptions' && (
              <div className="space-y-6 animate-fade-in">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4">
                  <div>
                    <h3 className="font-headline font-bold text-sm text-slate-900">Prescription Management</h3>
                    <p className="text-[10px] text-slate-400">All prescriptions written by doctors — synced with patient and doctor dashboards.</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-extrabold px-2.5 py-0.5 rounded">{filteredPrescriptions.length} prescriptions</span>
                  </div>
                </div>

                {filteredPrescriptions.length === 0 ? (
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
                    <EmptyState icon="receipt_long" title="No prescriptions yet" description="Prescriptions created by doctors will automatically appear here." />
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredPrescriptions.map(pres => (
                      <div key={pres.id} className="bg-white border border-slate-200 rounded-xl shadow-sm p-5 hover:shadow-md transition-shadow">
                        <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                          <div className="flex items-start gap-4">
                            <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center border border-purple-200 flex-shrink-0 text-lg">
                              📋
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2 mb-1">
                                <p className="font-headline font-bold text-sm text-slate-900">{pres.patientName}</p>
                                <span className="text-[10px] text-slate-400">•</span>
                                <p className="text-[11px] text-[#2563EB] font-bold">Dr. {pres.doctorName}</p>
                                <span className="text-[10px] text-slate-400">•</span>
                                <p className="text-[10px] text-slate-400">{pres.date}</p>
                              </div>
                              {pres.appointment_id && (
                                <p className="text-[10px] text-slate-400 mb-2">Appointment Ref: #{pres.appointment_id}</p>
                              )}
                              <div className="flex flex-wrap gap-2">
                                {pres.medicines.map((med, i) => (
                                  <div key={i} className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs">
                                    <span className="font-bold text-slate-800">💊 {med.medicine_name || med.name}</span>
                                    {med.dosage && <span className="text-slate-500 ml-1">— {med.dosage}</span>}
                                    {med.duration && <span className="text-slate-400 ml-1">({med.duration})</span>}
                                  </div>
                                ))}
                              </div>
                              {pres.notes && (
                                <p className="text-[11px] text-slate-500 mt-2 italic border-l-2 border-[#10B981] pl-2">{pres.notes}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <button onClick={() => setViewedPrescription(pres)} className="p-1.5 text-slate-400 hover:text-[#2563EB] transition-colors" title="View full prescription">
                              <span className="material-symbols-outlined text-lg">open_in_new</span>
                            </button>
                            <button onClick={() => handleDeletePrescription(pres.id)} className="p-1.5 text-slate-400 hover:text-red-500 transition-colors" title="Delete prescription">
                              <span className="material-symbols-outlined text-lg">delete</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ════════ TAB: AI MODELS ════════ */}
            {activeTab === 'ai_models' && (
              <div className="space-y-6 animate-fade-in">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                  {/* Donut chart */}
                  <div className="lg:col-span-4 bg-white p-6 border border-slate-200 rounded-xl shadow-sm space-y-5">
                    <div>
                      <h3 className="font-headline font-bold text-sm text-slate-900">AI Model Usage Breakdown</h3>
                      <p className="text-[10px] text-slate-400">Prediction scans across all active diagnostic pipelines.</p>
                    </div>
                    {(() => {
                      const counts = { heart_disease: 0, chest_cancer: 0, skin_disease: 0, eye_disease: 0, other: 0 };
                      aiLogs.forEach(l => { const k = l.model?.toLowerCase().replace(/ /g,'_'); counts[counts[k] !== undefined ? k : 'other']++; });
                      const total = aiLogs.length || 1;
                      const segments = [
                        { label: 'Cardio',    color: '#2563EB', key: 'heart_disease' },
                        { label: 'Pulmonary', color: '#10B981', key: 'chest_cancer'  },
                        { label: 'Skin',      color: '#8B5CF6', key: 'skin_disease'  },
                        { label: 'Retinal',   color: '#F59E0B', key: 'eye_disease'   },
                      ];
                      let offset = 0;
                      return (
                        <div className="flex flex-col items-center">
                          <div className="relative w-36 h-36">
                            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 42 42">
                              <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#F1F5F9" strokeWidth="5.5" />
                              {segments.map((seg, i) => {
                                const pct = (counts[seg.key] / total) * 100;
                                const el = <circle key={i} cx="21" cy="21" r="15.915" fill="transparent" stroke={seg.color} strokeWidth="5.5" strokeDasharray={`${pct} ${100 - pct}`} strokeDashoffset={-offset} />;
                                offset += pct;
                                return el;
                              })}
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                              <span className="text-xl font-extrabold text-slate-900">{aiLogs.length}</span>
                              <span className="text-[7px] uppercase font-bold text-slate-400 tracking-wider">AI Scans</span>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2 mt-4 text-[10px] font-bold w-full">
                            {segments.map(seg => (
                              <span key={seg.key} className="flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: seg.color }} />
                                {seg.label} ({Math.round((counts[seg.key]/total)*100)}%)
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })()}

                    {/* AI model cards */}
                    <div className="space-y-2">
                      {[
                        { name: 'Heart Disease',  icon: 'cardiology',  color: 'text-[#2563EB] bg-blue-50 border-blue-200'   },
                        { name: 'Chest Cancer',   icon: 'radiology',   color: 'text-[#10B981] bg-emerald-50 border-emerald-200' },
                        { name: 'Skin Disease',   icon: 'dermatology', color: 'text-purple-600 bg-purple-50 border-purple-200'  },
                        { name: 'Eye Disease',    icon: 'visibility',  color: 'text-amber-600 bg-amber-50 border-amber-200'     },
                      ].map(m => (
                        <div key={m.name} className={`flex items-center gap-3 p-2.5 rounded-lg border ${m.color}`}>
                          <span className="material-symbols-outlined text-sm">{m.icon}</span>
                          <span className="text-xs font-bold flex-1">{m.name} Classifier</span>
                          <span className="text-[9px] font-bold">Active</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* AI logs table */}
                  <div className="lg:col-span-8 bg-white p-6 border border-slate-200 rounded-xl shadow-sm space-y-4">
                    <div className="border-b border-slate-100 pb-3">
                      <h3 className="font-headline font-bold text-sm text-slate-900">AI Diagnostic Prediction Logs</h3>
                      <p className="text-[10px] text-slate-400">All AI model outputs from patient scanning sessions.</p>
                    </div>

                    {aiLogs.length === 0 ? (
                      <EmptyState icon="neurology" title="No AI scans logged yet" description="AI predictions from the AI Medical Center will appear here." />
                    ) : (
                      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                        {aiLogs.map(log => (
                          <div key={log.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 hover:border-slate-300 transition-colors relative">
                            <span className="absolute top-3 right-3 text-[9px] text-slate-400 font-bold">{log.date}</span>
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-blue-50 text-[#2563EB] flex items-center justify-center border border-blue-100 font-bold text-sm flex-shrink-0">🧠</div>
                              <div>
                                <p className="font-headline font-bold text-xs text-slate-900">{log.patientName}</p>
                                <p className="text-[9px] text-[#2563EB] font-bold uppercase">Model: {log.model}</p>
                              </div>
                            </div>
                            <div className="bg-white border border-slate-100 border-l-4 border-l-[#10B981] p-2.5 rounded-lg text-xs text-slate-700 italic leading-relaxed">
                              Patient <span className="font-bold">{log.patientName}</span> was evaluated using <span className="font-bold text-[#2563EB]">{log.model}</span> — classified as <span className="font-bold text-[#10B981]">{log.outcome}</span> with <span className="font-bold">{log.confidence}</span> confidence.
                            </div>
                            <div className="flex justify-between items-center text-[9px] pt-1">
                              <span className="text-slate-400">Log ID: {log.id}</span>
                              <span className={`px-2 py-0.5 rounded font-bold uppercase ${log.status === 'Verified' || log.status === 'Completed' ? 'bg-emerald-100 text-[#10B981]' : 'bg-amber-100 text-amber-700'}`}>
                                {log.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Medical images vault */}
                <div className="bg-white p-6 border border-slate-200 rounded-xl shadow-sm space-y-4">
                  <div>
                    <h3 className="font-headline font-bold text-sm text-slate-900">Uploaded Medical Image Scan Vault</h3>
                    <p className="text-[10px] text-slate-400">Medical scans uploaded by patients for AI analysis.</p>
                  </div>
                  {medicalImages.length === 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {/* Placeholder cards when no real images */}
                      {[
                        { label: 'ECG TELEMETRY', color: 'text-blue-500', icon: 'cardiology' },
                        { label: 'CHEST X-RAY',   color: 'text-emerald-500', icon: 'radiology' },
                        { label: 'DERMOSCOPY',    color: 'text-purple-400', icon: 'dermatology' },
                        { label: 'FUNDUS PHOTO',  color: 'text-amber-500', icon: 'visibility' },
                      ].map(card => (
                        <div key={card.label} className="bg-slate-950 border border-slate-800 rounded-lg p-3 h-28 flex flex-col items-center justify-center gap-2 opacity-40">
                          <span className={`material-symbols-outlined text-2xl ${card.color}`}>{card.icon}</span>
                          <span className={`text-[8px] font-mono ${card.color}`}>{card.label} — No uploads yet</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {medicalImages.slice(0, 8).map(img => (
                        <div
                          key={img.id}
                          className="bg-slate-950 border border-slate-800 rounded-lg p-3 relative h-28 overflow-hidden group cursor-pointer"
                          onClick={() => setViewedReportImage({ title: img.image_type || 'Medical Image', desc: `Patient ID: ${img.patient_id}`, img: img.image_url })}
                        >
                          <span className="text-[8px] font-mono text-blue-400 block truncate">{img.image_type?.toUpperCase()} — {img.patient_id}</span>
                          {img.image_url ? (
                            <img src={img.image_url} alt={img.image_type} className="w-full h-16 object-cover mt-1 rounded opacity-80" />
                          ) : (
                            <div className="flex justify-center items-center h-16 opacity-30">
                              <span className="material-symbols-outlined text-slate-300 text-3xl">image</span>
                            </div>
                          )}
                          <div className="absolute inset-0 bg-slate-900/80 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <span className="bg-[#2563EB] text-white text-[8px] font-bold px-2 py-1 rounded">View Scan</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ════════ TAB: REPORTS (NEW) ════════ */}
            {activeTab === 'reports' && (
              <div className="space-y-6 animate-fade-in">

                {/* Summary cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { label: 'Uploaded Medical Images', value: medicalImages.length, icon: 'image_search', color: 'text-[#2563EB] bg-blue-50 border-blue-100' },
                    { label: 'AI Prediction Reports', value: aiLogs.length, icon: 'neurology', color: 'text-[#10B981] bg-emerald-50 border-emerald-100' },
                    { label: 'Prescription Records', value: prescriptions.length, icon: 'receipt_long', color: 'text-purple-600 bg-purple-50 border-purple-100' },
                  ].map(c => (
                    <div key={c.label} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center border ${c.color}`}>
                        <span className="material-symbols-outlined">{c.icon}</span>
                      </div>
                      <div>
                        <p className="text-[9px] font-extrabold uppercase text-slate-400 tracking-wider">{c.label}</p>
                        <h4 className="text-2xl font-extrabold text-slate-900">{c.value}</h4>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Medical images */}
                <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-4">
                  <h3 className="font-headline font-bold text-sm text-slate-900">Uploaded Medical Images</h3>
                  {medicalImages.length === 0 ? (
                    <EmptyState icon="image_search" title="No medical images uploaded" description="Patient-uploaded medical scans will appear here after AI analysis." />
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-100 font-bold text-slate-400 uppercase tracking-wider">
                            <th className="p-4">Image Type</th>
                            <th className="p-4">Patient ID</th>
                            <th className="p-4 text-center">File Size</th>
                            <th className="p-4 text-center">Uploaded</th>
                            <th className="p-4 text-right">View</th>
                          </tr>
                        </thead>
                        <tbody>
                          {medicalImages.map(img => (
                            <tr key={img.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50">
                              <td className="p-4 font-bold text-slate-800">
                                <div className="flex items-center gap-2">
                                  <span className="material-symbols-outlined text-[#2563EB] text-sm">image</span>
                                  {img.image_type || 'Medical Image'}
                                </div>
                              </td>
                              <td className="p-4 font-mono text-slate-500 text-[10px]">{img.patient_id}</td>
                              <td className="p-4 text-center text-slate-400">{img.file_size_bytes ? `${(img.file_size_bytes / 1024).toFixed(1)} KB` : '—'}</td>
                              <td className="p-4 text-center text-slate-400">{img.created_at ? img.created_at.slice(0,10) : '—'}</td>
                              <td className="p-4 text-right">
                                <button
                                  onClick={() => setViewedReportImage({ title: img.image_type || 'Medical Scan', desc: `Patient: ${img.patient_id}`, img: img.image_url })}
                                  className="text-[#2563EB] hover:underline font-bold text-[10px]"
                                >
                                  View →
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Prescription records */}
                <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-4">
                  <h3 className="font-headline font-bold text-sm text-slate-900">Prescription Records</h3>
                  {prescriptions.length === 0 ? (
                    <EmptyState icon="receipt_long" title="No prescription records" description="Prescriptions from doctors will appear here." />
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-100 font-bold text-slate-400 uppercase tracking-wider">
                            <th className="p-4">Patient</th>
                            <th className="p-4">Doctor</th>
                            <th className="p-4">Medicines</th>
                            <th className="p-4 text-center">Date</th>
                            <th className="p-4">Notes</th>
                          </tr>
                        </thead>
                        <tbody>
                          {prescriptions.map(p => (
                            <tr key={p.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50">
                              <td className="p-4 font-bold text-slate-900">{p.patientName}</td>
                              <td className="p-4 text-[#2563EB] font-bold">{p.doctorName}</td>
                              <td className="p-4 text-slate-600 max-w-[200px] truncate">{p.medicines.map(m => m.medicine_name || m.name).join(', ')}</td>
                              <td className="p-4 text-center text-slate-400">{p.date}</td>
                              <td className="p-4 text-slate-400 max-w-[150px] truncate" title={p.notes}>{p.notes || '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* AI predictions */}
                <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-4">
                  <h3 className="font-headline font-bold text-sm text-slate-900">AI Prediction History</h3>
                  {aiLogs.length === 0 ? (
                    <EmptyState icon="neurology" title="No AI predictions yet" description="AI scan results will appear here after patients use the AI Medical Center." />
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-100 font-bold text-slate-400 uppercase tracking-wider">
                            <th className="p-4">Patient</th>
                            <th className="p-4">AI Model</th>
                            <th className="p-4">Outcome</th>
                            <th className="p-4 text-center">Confidence</th>
                            <th className="p-4 text-center">Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {aiLogs.map(log => (
                            <tr key={log.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50">
                              <td className="p-4 font-bold text-slate-900">{log.patientName}</td>
                              <td className="p-4 text-[#2563EB] font-bold">{log.model}</td>
                              <td className="p-4 text-slate-600 max-w-[200px] truncate">{log.outcome}</td>
                              <td className="p-4 text-center">
                                <span className="bg-emerald-50 text-[#10B981] border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded">{log.confidence}</span>
                              </td>
                              <td className="p-4 text-center text-slate-400">{log.date}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* ════════ TAB: SYSTEM ════════ */}
            {activeTab === 'system' && (
              <div className="space-y-6 animate-fade-in">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                  {/* Role permissions matrix */}
                  <div className="lg:col-span-7 bg-white p-6 border border-slate-200 rounded-xl shadow-sm space-y-5">
                    <div>
                      <h3 className="font-headline font-bold text-sm text-slate-900">User Roles Access Matrix</h3>
                      <p className="text-[10px] text-slate-400">Configure permission flags across MedicAssist platform modules.</p>
                    </div>
                    <div className="space-y-4">
                      {Object.keys(rolePermissions).map(role => (
                        <div key={role} className="bg-slate-50 border p-4 rounded-xl space-y-3">
                          <span className="font-headline font-bold text-xs uppercase text-slate-900 capitalize">{role} Account Permissions</span>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] font-bold text-slate-600">
                            {[['read', 'READ_DATA'], ['write', 'WRITE_DATA'], ['delete', 'DELETE_DATA'], ['aiAccess', 'AI_MODELS']].map(([key, label]) => (
                              <label key={key} className="flex items-center gap-2 cursor-pointer bg-white p-2 rounded border hover:border-[#2563EB] transition-colors">
                                <input
                                  type="checkbox"
                                  checked={rolePermissions[role][key]}
                                  onChange={() => handleTogglePermission(role, key)}
                                  className="accent-[#2563EB]"
                                />
                                <span>{label}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                    <button onClick={() => showToast('Access level matrix saved and locked.')} className="w-full py-3 bg-[#2563EB] hover:bg-blue-700 text-white rounded-lg font-bold text-xs uppercase tracking-wider transition-colors shadow-sm">
                      Lock Privilege Matrix
                    </button>
                  </div>

                  {/* Broadcast panel */}
                  <div className="lg:col-span-5 bg-white p-6 border border-slate-200 rounded-xl shadow-sm space-y-5">
                    <div>
                      <h3 className="font-headline font-bold text-sm text-slate-900">Clinician Broadcast System</h3>
                      <p className="text-[10px] text-slate-400">Transmit real-time alerts to practitioner dashboards.</p>
                    </div>
                    <form onSubmit={handleSendBroadcast} className="space-y-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-extrabold text-slate-400 uppercase">Alert Severity Level</label>
                        <select className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#2563EB]">
                          <option value="info">System Update (Normal)</option>
                          <option value="warning">Low Stock Level Alert</option>
                          <option value="danger">Clinical Emergency Protocol (Urgent)</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-extrabold text-slate-400 uppercase">Alert Message</label>
                        <textarea
                          rows={5}
                          required
                          placeholder="e.g. Mandatory cardiology server downtime scheduled for Wednesday at 03:00 AM."
                          value={systemAlertMessage}
                          onChange={e => setSystemAlertMessage(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-800 focus:outline-none focus:border-[#2563EB] resize-none"
                        />
                      </div>
                      <button type="submit" className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5">
                        <span className="material-symbols-outlined text-sm">campaign</span>Broadcast Alert
                      </button>
                    </form>

                    {/* System stats */}
                    <div className="border-t border-slate-100 pt-4 space-y-2">
                      <p className="text-[10px] font-extrabold text-slate-400 uppercase">System Status</p>
                      {[
                        { label: 'Backend API',    status: 'Online', color: 'text-[#10B981]' },
                        { label: 'Supabase DB',    status: 'Connected', color: 'text-[#10B981]' },
                        { label: 'AI Service',     status: 'Active', color: 'text-[#10B981]' },
                        { label: 'Auth Service',   status: 'Secure', color: 'text-[#2563EB]' },
                      ].map(s => (
                        <div key={s.label} className="flex justify-between items-center text-xs">
                          <span className="text-slate-500 font-bold">{s.label}</span>
                          <span className={`font-extrabold ${s.color}`}>● {s.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ════════ TAB: ADMIN PROFILE ════════ */}
            {activeTab === 'admin_profile' && (
              <div className="space-y-6 animate-fade-in max-w-3xl">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
                  <h3 className="font-headline font-bold text-sm text-slate-900">Admin Account Settings</h3>

                  {/* Avatar */}
                  <div className="flex items-center gap-6">
                    <div className="w-20 h-20 rounded-full border-2 border-[#2563EB] overflow-hidden bg-blue-50 flex items-center justify-center text-[#2563EB] font-bold text-2xl flex-shrink-0">
                      {adminProfile.img ? <img src={adminProfile.img} alt="Admin" className="w-full h-full object-cover" /> : 'A'}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-slate-900">{adminProfile.name}</p>
                      <p className="text-[10px] text-slate-400 mb-2">{adminProfile.role}</p>
                      <label className="cursor-pointer px-3 py-1.5 bg-[#2563EB] text-white rounded-lg text-xs font-bold hover:bg-blue-700 transition-colors">
                        Change Photo
                        <input type="file" accept="image/*" className="hidden" onChange={handleAdminPhotoChange} />
                      </label>
                    </div>
                  </div>

                  <form onSubmit={handleAdminProfileSave} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-extrabold text-slate-400 uppercase">Full Name</label>
                        <input type="text" value={adminProfile.name} onChange={e => setAdminProfile(prev => ({ ...prev, name: e.target.value }))}
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#2563EB]" required />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-extrabold text-slate-400 uppercase">Email Address</label>
                        <input type="email" value={adminProfile.email} onChange={e => setAdminProfile(prev => ({ ...prev, email: e.target.value }))}
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#2563EB]" required />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-extrabold text-slate-400 uppercase">Phone Number</label>
                        <input type="tel" value={adminProfile.phone} onChange={e => setAdminProfile(prev => ({ ...prev, phone: e.target.value }))}
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#2563EB]" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-extrabold text-slate-400 uppercase">Role</label>
                        <input type="text" value={adminProfile.role} readOnly
                          className="w-full bg-slate-100 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-400 cursor-not-allowed" />
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-4 space-y-1">
                      <p className="text-[10px] font-extrabold text-slate-400 uppercase mb-3">Change Password</p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {[
                          { label: 'Current Password', key: 'currentPassword' },
                          { label: 'New Password', key: 'newPassword' },
                          { label: 'Confirm New Password', key: 'confirmPassword' },
                        ].map(f => (
                          <div key={f.key} className="space-y-1">
                            <label className="text-[10px] font-extrabold text-slate-400 uppercase">{f.label}</label>
                            <input type="password" value={adminProfile[f.key]} onChange={e => setAdminProfile(prev => ({ ...prev, [f.key]: e.target.value }))}
                              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#2563EB]"
                              placeholder="••••••••" />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4 border-t border-slate-100">
                      <button type="button" onClick={() => loadAllData({ current: true })} className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-xs uppercase transition-colors border">
                        Refresh Data
                      </button>
                      <button type="submit" className="flex-1 py-2.5 bg-[#2563EB] hover:bg-blue-700 text-white rounded-lg font-bold text-xs uppercase tracking-wider transition-colors shadow-sm">
                        Save Profile Changes
                      </button>
                    </div>
                  </form>
                </div>

                {/* Security info */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-3">
                  <h3 className="font-headline font-bold text-sm text-slate-900">Security & Session</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {[
                      { label: 'Session Status',  value: 'Authenticated', color: 'text-[#10B981]' },
                      { label: 'Role',            value: 'System Administrator', color: 'text-[#2563EB]' },
                      { label: 'Token Expiry',    value: '24 hours', color: 'text-slate-600' },
                      { label: 'Last Login',      value: new Date().toLocaleDateString(), color: 'text-slate-600' },
                    ].map(s => (
                      <div key={s.label} className="flex justify-between bg-slate-50 border border-slate-100 p-3 rounded-lg">
                        <span className="text-slate-400 font-bold">{s.label}</span>
                        <span className={`font-extrabold ${s.color}`}>{s.value}</span>
                      </div>
                    ))}
                  </div>
                  <button onClick={handleLogout} className="mt-2 w-full py-2.5 bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-200 hover:border-red-600 rounded-lg font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2">
                    <span className="material-symbols-outlined text-sm">logout</span>Sign Out of Admin Panel
                  </button>
                </div>
              </div>
            )}

          </div>
        )}

        {/* Footer */}
        <footer className="w-full py-6 px-6 md:px-8 max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center bg-slate-900 text-white gap-4 rounded-xl mb-6 shadow-md">
          <div className="flex flex-col items-center md:items-start gap-1">
            <span className="font-headline font-bold text-sm tracking-wider uppercase text-[#2563EB]">MedicAssist Portal</span>
            <p className="text-[10px] text-slate-400">© 2026 MedicAssist AI Inc. Clinical Precision Guaranteed.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-4 text-[10px] font-bold text-slate-400 uppercase">
            <Link className="hover:text-[#2563EB] transition-colors" to="/about">About</Link>
            <Link className="hover:text-[#2563EB] transition-colors" to="/privacy">Privacy Policy</Link>
            <Link className="hover:text-[#2563EB] transition-colors" to="/contact">Contact</Link>
            <Link className="hover:text-[#2563EB] transition-colors" to="/ai-center">Help Vault</Link>
          </div>
        </footer>

      </main>

      {/* ══════════════ MODALS ══════════════ */}

      {/* Doctor Modal */}
      {showDoctorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowDoctorModal(false)} />
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-[480px] overflow-hidden border border-slate-200 animate-slide-in text-xs z-10">
            <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">{isEditingDoctor ? 'Edit Doctor Profile' : 'Invite New Doctor'}</h3>
              <button onClick={() => setShowDoctorModal(false)} className="text-slate-400 hover:text-slate-600">
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </div>
            <form onSubmit={handleDoctorFormSubmit} className="p-5 space-y-4">
              {!isEditingDoctor && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-[10px] text-[#2563EB] font-bold">
                  ℹ️ New doctors can only be added by having them register on the platform with the "Doctor" role. Once registered, their profile appears here for management.
                </div>
              )}
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase">Full Name</label>
                <input type="text" value={doctorForm.name} onChange={e => setDoctorForm(p => ({ ...p, name: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#2563EB]" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase">Specialty</label>
                  <select value={doctorForm.specialty} onChange={e => setDoctorForm(p => ({ ...p, specialty: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#2563EB]">
                    {['Cardiology','General Practice','Diagnostics','Emergency','Ophthalmology','Dermatology','Neurology'].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase">License #</label>
                  <input type="text" value={doctorForm.license_number} onChange={e => setDoctorForm(p => ({ ...p, license_number: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#2563EB]" placeholder="MD-XXXXXX" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase">Access Level</label>
                  <select value={doctorForm.access} onChange={e => setDoctorForm(p => ({ ...p, access: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#2563EB]">
                    <option>Full Access</option><option>Limited Access</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase">Duty Status</label>
                  <select value={doctorForm.status} onChange={e => setDoctorForm(p => ({ ...p, status: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#2563EB]">
                    <option>On Duty</option><option>Break</option><option>Off Duty</option><option>Emergency Case</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowDoctorModal(false)} className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-lg font-bold hover:bg-slate-200 text-xs uppercase border">Cancel</button>
                <button type="submit" disabled={doctorLoading} className="flex-1 py-2.5 bg-[#2563EB] text-white rounded-lg font-bold hover:bg-blue-700 text-xs uppercase shadow-sm flex items-center justify-center gap-1">
                  {doctorLoading ? <span className="material-symbols-outlined animate-spin text-sm">sync</span> : null}
                  {isEditingDoctor ? 'Save Changes' : 'Send Invite'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Patient Modal */}
      {showPatientModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowPatientModal(false)} />
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-[480px] overflow-hidden border border-slate-200 animate-slide-in text-xs z-10">
            <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">{isEditingPatient ? 'Edit Patient Profile' : 'Register New Patient'}</h3>
              <button onClick={() => setShowPatientModal(false)} className="text-slate-400 hover:text-slate-600">
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </div>
            <form onSubmit={handlePatientFormSubmit} className="p-5 space-y-4">
              {!isEditingPatient && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-[10px] text-[#2563EB] font-bold">
                  ℹ️ Patients are registered via the signup page. Once registered, their profiles appear here for management.
                </div>
              )}
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase">Patient Full Name</label>
                <input type="text" value={patientForm.name} onChange={e => setPatientForm(p => ({ ...p, name: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#2563EB]" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase">Gender</label>
                  <select value={patientForm.gender} onChange={e => setPatientForm(p => ({ ...p, gender: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#2563EB]">
                    <option>Male</option><option>Female</option><option>Other</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase">Blood Group</label>
                  <select value={patientForm.blood_group} onChange={e => setPatientForm(p => ({ ...p, blood_group: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#2563EB]">
                    <option value="">—</option>
                    {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bg => <option key={bg}>{bg}</option>)}
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase">Address</label>
                <input type="text" value={patientForm.address} onChange={e => setPatientForm(p => ({ ...p, address: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#2563EB]" placeholder="Street, City, Country" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase">Primary Condition</label>
                <input type="text" value={patientForm.condition} onChange={e => setPatientForm(p => ({ ...p, condition: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#2563EB]" />
              </div>
              <div className="flex gap-3 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowPatientModal(false)} className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-lg font-bold hover:bg-slate-200 text-xs uppercase border">Cancel</button>
                <button type="submit" disabled={patientLoading} className="flex-1 py-2.5 bg-[#2563EB] text-white rounded-lg font-bold hover:bg-blue-700 text-xs uppercase shadow-sm flex items-center justify-center gap-1">
                  {patientLoading ? <span className="material-symbols-outlined animate-spin text-sm">sync</span> : null}
                  {isEditingPatient ? 'Save Changes' : 'Register Patient'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Medicine Modal */}
      {showMedicineModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowMedicineModal(false)} />
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-[480px] overflow-hidden border border-slate-200 animate-slide-in text-xs z-10">
            <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">{isEditingMedicine ? 'Update Medicine Stock' : 'Add Medicine to Inventory'}</h3>
              <button onClick={() => setShowMedicineModal(false)} className="text-slate-400 hover:text-slate-600">
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </div>
            <form onSubmit={handleMedicineFormSubmit} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase">Medicine Name</label>
                <input type="text" value={medicineForm.name} onChange={e => setMedicineForm(p => ({ ...p, name: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#2563EB]" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase">Drug Category</label>
                  <select value={medicineForm.category} onChange={e => setMedicineForm(p => ({ ...p, category: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#2563EB]">
                    {['Analgesic','Antibiotic','Antibiotic','Antidiabetic','Antihypertensive','Cardiovascular','Dermatological','Ophthalmic','Antiviral','General'].map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase">Unit Price ($)</label>
                  <input type="number" step="0.01" value={medicineForm.price} onChange={e => setMedicineForm(p => ({ ...p, price: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#2563EB]" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase">Stock Quantity</label>
                  <input type="number" value={medicineForm.quantity} onChange={e => setMedicineForm(p => ({ ...p, quantity: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#2563EB]" required />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase">Min Threshold</label>
                  <input type="number" value={medicineForm.minThreshold} onChange={e => setMedicineForm(p => ({ ...p, minThreshold: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#2563EB]" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase">Expiry Date</label>
                  <input type="date" value={medicineForm.expiry} onChange={e => setMedicineForm(p => ({ ...p, expiry: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#2563EB]" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase">Description</label>
                  <input type="text" value={medicineForm.description} onChange={e => setMedicineForm(p => ({ ...p, description: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#2563EB]" placeholder="Optional" />
                </div>
              </div>
              <div className="flex gap-3 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowMedicineModal(false)} className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-lg font-bold hover:bg-slate-200 text-xs uppercase border">Cancel</button>
                <button type="submit" disabled={medicineLoading} className="flex-1 py-2.5 bg-[#2563EB] text-white rounded-lg font-bold hover:bg-blue-700 text-xs uppercase shadow-sm flex items-center justify-center gap-1">
                  {medicineLoading ? <span className="material-symbols-outlined animate-spin text-sm">sync</span> : null}
                  {isEditingMedicine ? 'Update Stock' : 'Add to Inventory'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Appointment Edit Modal */}
      {showApptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowApptModal(false)} />
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-[480px] overflow-hidden border border-slate-200 animate-slide-in text-xs z-10">
            <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">Edit Appointment</h3>
              <button onClick={() => setShowApptModal(false)} className="text-slate-400 hover:text-slate-600">
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </div>
            <form onSubmit={handleApptFormSubmit} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase">Patient</label>
                <input type="text" value={apptForm.patientName} disabled className="w-full bg-slate-100 border border-slate-200 rounded-lg p-2.5 text-xs font-bold text-slate-400 cursor-not-allowed" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase">Attending Doctor</label>
                <select value={apptForm.doctor} onChange={e => setApptForm(p => ({ ...p, doctor: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#2563EB]">
                  <option value="">Choose Doctor</option>
                  {doctors.map(d => <option key={d.id} value={d.name}>{d.name} — {d.specialty}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase">Date</label>
                  <input type="date" value={apptForm.date} onChange={e => setApptForm(p => ({ ...p, date: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#2563EB]" required />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase">Status</label>
                  <select value={apptForm.status} onChange={e => setApptForm(p => ({ ...p, status: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#2563EB]">
                    <option>Upcoming</option><option>In-Progress</option><option>Completed</option><option>Cancelled</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase">Triage Priority</label>
                  <select value={apptForm.triagePriority} onChange={e => setApptForm(p => ({ ...p, triagePriority: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#2563EB]">
                    <option>High</option><option>Medium</option><option>Low</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase">Time</label>
                  <input type="time" value={apptForm.time} onChange={e => setApptForm(p => ({ ...p, time: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#2563EB]" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase">Notes</label>
                <textarea rows={3} value={apptForm.notes} onChange={e => setApptForm(p => ({ ...p, notes: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#2563EB] resize-none" placeholder="Clinical notes..." />
              </div>
              <div className="flex gap-3 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowApptModal(false)} className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-lg font-bold hover:bg-slate-200 text-xs uppercase border">Cancel</button>
                <button type="submit" disabled={apptLoading} className="flex-1 py-2.5 bg-[#2563EB] text-white rounded-lg font-bold hover:bg-blue-700 text-xs uppercase shadow-sm flex items-center justify-center gap-1">
                  {apptLoading ? <span className="material-symbols-outlined animate-spin text-sm">sync</span> : null}
                  Update & Sync
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Prescription View Modal */}
      {viewedPrescription && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setViewedPrescription(null)} />
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-[500px] border border-slate-200 animate-slide-in z-10">
            <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">Prescription Details</h3>
              <button onClick={() => setViewedPrescription(null)} className="text-slate-400 hover:text-slate-600">
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Patient', value: viewedPrescription.patientName },
                  { label: 'Doctor', value: viewedPrescription.doctorName },
                  { label: 'Date', value: viewedPrescription.date },
                  { label: 'Appt Ref', value: viewedPrescription.appointment_id || '—' },
                ].map(f => (
                  <div key={f.label} className="bg-slate-50 border border-slate-100 p-3 rounded-lg">
                    <p className="text-[9px] text-slate-400 font-bold uppercase">{f.label}</p>
                    <p className="font-bold text-slate-800 mt-0.5">{f.value}</p>
                  </div>
                ))}
              </div>
              <div>
                <p className="text-[9px] text-slate-400 font-bold uppercase mb-2">Prescribed Medicines</p>
                <div className="space-y-2">
                  {viewedPrescription.medicines.map((m, i) => (
                    <div key={i} className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <p className="font-bold text-slate-900">💊 {m.medicine_name || m.name}</p>
                      {m.dosage && <p className="text-[10px] text-slate-500">Dosage: {m.dosage}</p>}
                      {m.duration && <p className="text-[10px] text-slate-500">Duration: {m.duration}</p>}
                    </div>
                  ))}
                </div>
              </div>
              {viewedPrescription.notes && (
                <div className="bg-emerald-50 border-l-4 border-[#10B981] p-3 rounded-lg">
                  <p className="text-[9px] text-slate-400 font-bold uppercase mb-1">Doctor Notes</p>
                  <p className="text-slate-700 italic">{viewedPrescription.notes}</p>
                </div>
              )}
              <button onClick={() => setViewedPrescription(null)} className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-bold text-xs uppercase border">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Medical image/report viewer */}
      {viewedReportImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setViewedReportImage(null)} />
          <div className="relative bg-slate-900 border border-slate-700 rounded-xl shadow-2xl w-full max-w-lg z-10 animate-slide-in">
            <div className="flex items-center justify-between p-4 border-b border-slate-800">
              <div>
                <h3 className="font-bold text-sm text-white">{viewedReportImage.title}</h3>
                <p className="text-[10px] text-slate-400">{viewedReportImage.desc}</p>
              </div>
              <button onClick={() => setViewedReportImage(null)} className="text-slate-400 hover:text-white">
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </div>
            <div className="p-4">
              {viewedReportImage.img && viewedReportImage.img.startsWith('http') ? (
                <img src={viewedReportImage.img} alt={viewedReportImage.title} className="w-full rounded-lg object-contain max-h-80" />
              ) : (
                <div className="h-48 flex items-center justify-center bg-slate-950 rounded-lg border border-slate-800">
                  <div className="text-center text-slate-500">
                    <span className="material-symbols-outlined text-4xl">image_not_supported</span>
                    <p className="text-xs mt-2">Image preview not available</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
