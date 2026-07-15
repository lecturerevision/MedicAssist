import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import { useToast } from '../components/ui/Toast';

export default function DoctorDashboard() {
  const navigate = useNavigate();
  const toast = useToast();

  // General Loading & Auth States
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const currentUserRef = useRef(null);

  // Tab Navigation
  const [activeTab, setActiveTab] = useState('overview');

  // Real Database Lists
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [aiReports, setAiReports] = useState([]);
  const [medicines, setMedicines] = useState([]);

  // Modals & Action States
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [selectedPrescription, setSelectedPrescription] = useState(null);

  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [showPatientModal, setShowPatientModal] = useState(false);
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [isWriteMode, setIsWriteMode] = useState(true); // true = write new, false = edit existing

  // Search & Filters
  const [apptSearch, setApptSearch] = useState('');
  const [apptFilter, setApptFilter] = useState('all');
  const [patientSearch, setPatientSearch] = useState('');
  const [prescriptionSearch, setPrescriptionSearch] = useState('');

  // Form States
  const [saving, setSaving] = useState(false);
  const [prescriptionForm, setPrescriptionForm] = useState({
    patientId: '',
    appointmentId: '',
    medicinesList: [{ name: '', dosage: '', timing: '1-0-1', duration: '7 days' }],
    notes: ''
  });

  const [profileForm, setProfileForm] = useState({
    fullName: '',
    phone: '',
    specialty: '',
    licenseNumber: '',
    bio: '',
    experience: '',
    qualifications: '',
    profileImage: ''
  });

  const [scheduleForm, setScheduleForm] = useState({
    workingDays: {
      monday: { active: true, start: '09:00 AM', end: '05:00 PM' },
      tuesday: { active: true, start: '09:00 AM', end: '05:00 PM' },
      wednesday: { active: true, start: '09:00 AM', end: '05:00 PM' },
      thursday: { active: true, start: '09:00 AM', end: '05:00 PM' },
      friday: { active: true, start: '09:00 AM', end: '05:00 PM' },
      saturday: { active: false, start: '09:00 AM', end: '02:00 PM' },
      sunday: { active: false, start: '09:00 AM', end: '12:00 PM' }
    }
  });

  // Avatar catalogs for professional personalization
  const AVATARS = [
    'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150',
    'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150',
    'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=150',
    'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=150'
  ];

  // Core loading pipeline
  const loadDashboardData = async (mounted = true) => {
    try {
      let me;
      try {
        me = await api.auth.me();
      } catch (err) {
        console.warn("Session retrieval failed, trying local storage:", err);
        const localUserStr = localStorage.getItem('user');
        if (localUserStr) {
          me = JSON.parse(localUserStr);
        }
      }

      if (!me || me.role !== 'doctor') {
        navigate('/login');
        return;
      }

      if (mounted) {
        setCurrentUser(me);
        currentUserRef.current = me;

        // Auto-populate profile settings form using db doctor metadata
        const metadata = me.doctorProfile?.working_hours?.profile_metadata || {};
        setProfileForm({
          fullName: me.full_name || '',
          phone: me.phone || '',
          specialty: me.doctorProfile?.specialty || 'General Practice',
          licenseNumber: me.doctorProfile?.license_number || '',
          bio: metadata.bio || 'Clinical health practitioner specializing in therapeutic medicine workflows.',
          experience: metadata.experience || '8 Years',
          qualifications: metadata.qualifications || 'MD, FACC',
          profileImage: metadata.profileImage || AVATARS[0]
        });

        // Load scheduling hours if configured
        if (me.doctorProfile?.working_hours?.schedule) {
          setScheduleForm({ workingDays: me.doctorProfile.working_hours.schedule });
        } else if (me.doctorProfile?.working_hours && !me.doctorProfile.working_hours.profile_metadata) {
          // Format compatible with default jsonb schema structure
          const formatted = {};
          Object.keys(me.doctorProfile.working_hours).forEach(day => {
            const val = me.doctorProfile.working_hours[day];
            formatted[day] = {
              active: true,
              start: val.start || '09:00 AM',
              end: val.end || '05:00 PM'
            };
          });
          setScheduleForm({ workingDays: { ...scheduleForm.workingDays, ...formatted } });
        }
      }

      // Fetch operational clinical tables
      const [appts, patientsList, prescriptionsList, scans, meds] = await Promise.all([
        api.appointments.list(),
        api.profiles.listPatients(1, 50),
        api.prescriptions.list(),
        api.ai.getPredictionHistory(),
        api.pharmacy.getMedicines()
      ]);

      if (!mounted) return;

      // 1. Map appointments
      const doctorAppointments = (appts || []).map((appt) => {
        const patientName = appt.patients?.users?.full_name || appt.patientName || 'Unknown Patient';
        const phone = appt.patients?.users?.phone || '';
        const dob = appt.patients?.date_of_birth || '';
        const gender = appt.patients?.gender || '';
        const blood = appt.patients?.blood_group || '';
        const history = appt.patients?.medical_history || [];

        return {
          id: appt.id,
          patientId: appt.patient_id,
          patientName,
          phone,
          dob,
          gender,
          bloodGroup: blood,
          medicalHistory: history,
          dateRaw: appt.appointment_date,
          date: appt.appointment_date ? new Date(appt.appointment_date).toLocaleDateString() : 'TBD',
          time: appt.appointment_date ? new Date(appt.appointment_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'TBD',
          status: appt.status || 'scheduled',
          notes: appt.notes || appt.reasoning || ''
        };
      }).sort((a, b) => new Date(b.dateRaw) - new Date(a.dateRaw));
      setAppointments(doctorAppointments);

      // 2. Resolve Active Patients List based on mapped appointments
      const activePatientIds = [...new Set(doctorAppointments.map(a => a.patientId))];
      const activePatientsMapped = (patientsList?.data || patientsList || []).map(p => ({
        id: p.id,
        name: p.users?.full_name || 'Patient',
        email: p.users?.email || '',
        phone: p.users?.phone || '',
        gender: p.gender || 'male',
        bloodGroup: p.blood_group || 'O+',
        dob: p.date_of_birth || 'Not Recorded',
        address: p.address || 'Not Recorded',
        emergencyContact: p.emergency_contact || 'None',
        medicalHistory: p.medical_history || []
      })).filter(p => activePatientIds.includes(p.id));
      setPatients(activePatientsMapped);

      // 3. Set prescriptions list
      setPrescriptions(prescriptionsList || []);

      // 4. Map AI reports
      setAiReports(scans || []);

      // 5. Store available inventory list
      setMedicines(meds || []);

    } catch (err) {
      console.error('Clinical dashboard sync failed:', err);
      toast.error('Could not synchronize dashboard with Supabase backend.');
    } finally {
      if (mounted) setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    void loadDashboardData(mounted);

    const handleAppointmentsUpdated = () => {
      void loadDashboardData(mounted);
    };

    window.addEventListener('appointmentsUpdated', handleAppointmentsUpdated);
    return () => {
      mounted = false;
      window.removeEventListener('appointmentsUpdated', handleAppointmentsUpdated);
    };
  }, []);

  // Dashboard Metrics calculations
  const metrics = {
    totalAppointments: appointments.length,
    upcoming: appointments.filter((appt) => appt.status === 'scheduled').length,
    completed: appointments.filter((appt) => appt.status === 'completed').length,
    activePatients: patients.length,
    aiScans: aiReports.length,
    prescriptionActivity: prescriptions.length
  };

  // Appointment Status action
  const handleUpdateAppointment = async (apptId, status, notes, date = null) => {
    setSaving(true);
    try {
      await api.appointments.updateStatus(apptId, status, notes);
      
      // If rescheduling date is provided
      if (date) {
        // Express backend is now enhanced to update appointment_date in the same call
        await secureAppointmentReschedule(apptId, status, notes, date);
      }

      toast.success(`Appointment successfully updated!`);
      setShowRescheduleModal(false);
      setSelectedAppointment(null);
      void loadDashboardData(true);
      window.dispatchEvent(new Event('appointmentsUpdated'));
    } catch (err) {
      toast.error('Failed to update appointment: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  // Reschedule API helper
  const secureAppointmentReschedule = async (apptId, status, notes, date) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`http://localhost:5000/api/appointments/${apptId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      },
      body: JSON.stringify({ status, notes, appointmentDate: date })
    });
    if (!response.ok) throw new Error('Reschedule sync failed.');
    return response.json();
  };

  // Prescription Dynamic Medicine list helpers
  const addMedicineRow = () => {
    setPrescriptionForm(prev => ({
      ...prev,
      medicinesList: [...prev.medicinesList, { name: '', dosage: '', timing: '1-0-1', duration: '7 days' }]
    }));
  };

  const removeMedicineRow = (index) => {
    const list = [...prescriptionForm.medicinesList];
    list.splice(index, 1);
    setPrescriptionForm(prev => ({ ...prev, medicinesList: list }));
  };

  const handleMedicineRowChange = (index, field, value) => {
    const list = [...prescriptionForm.medicinesList];
    list[index][field] = value;
    setPrescriptionForm(prev => ({ ...prev, medicinesList: list }));
  };

  // Create Prescription
  const handleSavePrescription = async (e) => {
    e.preventDefault();
    if (!prescriptionForm.patientId) {
      toast.warning('Please select a patient.');
      return;
    }
    const filteredMeds = prescriptionForm.medicinesList.filter(m => m.name.trim() !== '');
    if (filteredMeds.length === 0) {
      toast.warning('Please add at least one medicine.');
      return;
    }

    setSaving(true);
    try {
      if (isWriteMode) {
        // CREATE
        await api.prescriptions.create(
          prescriptionForm.patientId,
          prescriptionForm.appointmentId || null,
          filteredMeds,
          prescriptionForm.notes
        );
        toast.success('Prescription created successfully!');
      } else {
        // UPDATE (CRUD Edit)
        await api.prescriptions.update(
          selectedPrescription.id,
          filteredMeds,
          prescriptionForm.notes
        );
        toast.success('Prescription updated successfully!');
      }
      
      // Reset form
      setPrescriptionForm({
        patientId: '',
        appointmentId: '',
        medicinesList: [{ name: '', dosage: '', timing: '1-0-1', duration: '7 days' }],
        notes: ''
      });
      setShowPrescriptionModal(false);
      setSelectedPrescription(null);
      void loadDashboardData(true);
    } catch (err) {
      toast.error('Prescription transaction failed: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  // Delete Prescription
  const handleDeletePrescription = async (presId) => {
    if (!window.confirm('Are you sure you want to delete this prescription?')) return;
    try {
      await api.prescriptions.delete(presId);
      toast.success('Prescription deleted successfully.');
      void loadDashboardData(true);
    } catch (err) {
      toast.error('Failed to delete prescription: ' + err.message);
    }
  };

  // Save Working Hours Availability
  const handleSaveSchedule = async () => {
    setSaving(true);
    try {
      const schedule = {
        schedule: scheduleForm.workingDays,
        profile_metadata: currentUser?.doctorProfile?.working_hours?.profile_metadata || {}
      };
      await api.doctors.updateWorkingHours(schedule);
      toast.success('Availability settings synchronized successfully!');
      void loadDashboardData(true);
    } catch (err) {
      toast.error('Schedule saving failed: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  // Save Doctor Profile
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const profileData = {
        specialty: profileForm.specialty,
        license_number: profileForm.licenseNumber,
        full_name: profileForm.fullName,
        phone: profileForm.phone,
        working_hours: {
          schedule: scheduleForm.workingDays,
          profile_metadata: {
            bio: profileForm.bio,
            experience: profileForm.experience,
            qualifications: profileForm.qualifications,
            profileImage: profileForm.profileImage
          }
        }
      };

      await api.profiles.updateDoctor(currentUser.profileId, profileData);
      toast.success('Clinical settings profile updated successfully!');
      void loadDashboardData(true);
      setActiveTab('overview');
    } catch (err) {
      toast.error('Profile saving failed: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  // Open Patient chart summary modal
  const openPatientChart = async (patientId) => {
    const pat = patients.find(p => p.id === patientId) || appointments.find(a => a.patientId === patientId);
    if (!pat) return;

    setLoading(true);
    try {
      // Fetch full history logs for this patient specifically
      const [historyList, imagesList] = await Promise.all([
        api.ai.getPredictionHistory(patientId),
        api.medicalImages.list(patientId)
      ]);

      const patientDetails = {
        id: patientId,
        name: pat.patientName || pat.name || 'Unknown Patient',
        dob: pat.dob || 'Not Recorded',
        gender: pat.gender || 'male',
        bloodGroup: pat.bloodGroup || 'O+',
        phone: pat.phone || 'None',
        address: pat.address || 'None',
        emergencyContact: pat.emergencyContact || 'None',
        medicalHistory: pat.medicalHistory || [],
        aiScans: historyList || [],
        images: imagesList || [],
        prescriptions: prescriptions.filter(pr => pr.patient_id === patientId),
        appointments: appointments.filter(ap => ap.patientId === patientId)
      };

      setSelectedPatient(patientDetails);
      setShowPatientModal(true);
    } catch (err) {
      toast.error('Could not fetch patient clinical folder: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Trigger prescription editor mode
  const openPrescriptionEditor = (pres) => {
    setSelectedPrescription(pres);
    setIsWriteMode(false);
    setPrescriptionForm({
      patientId: pres.patient_id,
      appointmentId: pres.appointment_id || '',
      medicinesList: Array.isArray(pres.medicines) ? pres.medicines : JSON.parse(pres.medicines || '[]'),
      notes: pres.notes || ''
    });
    setShowPrescriptionModal(true);
  };

  // Trigger prescription writer write mode
  const openPrescriptionWriter = (patientId = '', apptId = '') => {
    setIsWriteMode(true);
    setSelectedPrescription(null);
    setPrescriptionForm({
      patientId,
      appointmentId: apptId,
      medicinesList: [{ name: '', dosage: '', timing: '1-0-1', duration: '7 days' }],
      notes: ''
    });
    setShowPrescriptionModal(true);
  };

  // Close modals
  const closeModals = () => {
    setShowRescheduleModal(false);
    setShowPatientModal(false);
    setShowPrescriptionModal(false);
    setSelectedAppointment(null);
    setSelectedPatient(null);
    setSelectedPrescription(null);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.dispatchEvent(new Event('authChange'));
    navigate('/login');
  };

  // Search/Filters calculations
  const filteredAppointments = appointments.filter(appt => {
    const matchesSearch = appt.patientName.toLowerCase().includes(apptSearch.toLowerCase()) || 
                          appt.notes.toLowerCase().includes(apptSearch.toLowerCase());
    const matchesFilter = apptFilter === 'all' ? true : appt.status === apptFilter;
    return matchesSearch && matchesFilter;
  });

  const filteredPatients = patients.filter(pat => 
    pat.name.toLowerCase().includes(patientSearch.toLowerCase()) || 
    pat.phone.includes(patientSearch)
  );

  const filteredPrescriptions = prescriptions.filter(pres => {
    const patName = pres.patients?.users?.full_name || 'Patient';
    return patName.toLowerCase().includes(prescriptionSearch.toLowerCase()) || 
           (pres.notes || '').toLowerCase().includes(prescriptionSearch.toLowerCase());
  });

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 text-slate-500">
        <span className="material-symbols-outlined text-4xl text-primary animate-spin mb-3">sync</span>
        <div className="font-semibold text-sm">Loading clinic workstation...</div>
      </div>
    );
  }

  const activeAvatar = profileForm.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser?.full_name || 'Doctor')}&size=100&background=2563EB&color=ffffff`;

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800 font-body antialiased">
      {/* ── Side Bar ── */}
      <aside className="hidden lg:flex flex-col w-72 bg-white border-r border-slate-200 sticky top-0 h-screen overflow-y-auto z-10 shadow-sm">
        <div onClick={() => setActiveTab('overview')} className="px-6 py-5 flex items-center gap-3 border-b border-slate-100 cursor-pointer hover:opacity-90 transition-opacity">
          <span className="material-symbols-outlined text-[#2563EB] text-3xl font-bold">medical_services</span>
          <div className="flex flex-col">
            <span className="font-headline font-bold text-[#334155] text-sm tracking-wider uppercase leading-none">MedicAssist</span>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Clinical Station</span>
          </div>
        </div>

        {/* Doctor profile snippet */}
        <div 
          onClick={() => setActiveTab('profile')}
          className="px-5 py-4 border-b border-slate-100 bg-slate-50/50 cursor-pointer hover:bg-slate-100/70 transition-all group"
        >
          <div className="flex items-center gap-3.5">
            <div className="h-12 w-12 rounded-xl ring-2 ring-primary/10 overflow-hidden flex-shrink-0 group-hover:ring-primary/30 transition-all">
              <img src={activeAvatar} alt="Doctor avatar" className="w-full h-full object-cover" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-xs text-slate-800 truncate group-hover:text-primary transition-colors">{currentUser?.full_name}</span>
              <span className="text-[10px] text-primary font-bold">{profileForm.specialty}</span>
              <span className="text-[9px] text-slate-400 font-medium tracking-wide mt-0.5">{profileForm.licenseNumber || 'MD-102938'}</span>
            </div>
          </div>
        </div>

        {/* Nav list */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-3 mb-2">Workspace</p>
          {[
            { id: 'overview', label: 'Clinical Summary', icon: 'dashboard' },
            { id: 'appointments', label: 'Appointments Registry', icon: 'event' },
            { id: 'patients', label: 'Patients Catalog', icon: 'group' },
            { id: 'prescriptions', label: 'Prescriptions CRUD', icon: 'prescriptions' },
            { id: 'ai_reports', label: 'AI Diagnostic Logs', icon: 'psychology' },
            { id: 'schedule', label: 'Availability Config', icon: 'schedule' },
            { id: 'profile', label: 'Profile', icon: 'account_circle' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-bold text-xs transition-all duration-200 group relative ${activeTab === tab.id ? 'bg-primary text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
            >
              <span className="material-symbols-outlined text-[18px] flex-shrink-0">{tab.icon}</span>
              <span className="truncate">{tab.label}</span>
              {activeTab === tab.id && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white/80"></span>}
            </button>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-600 hover:border-red-100 font-bold text-xs transition-colors"
          >
            <span className="material-symbols-outlined text-base">logout</span>
            Logout Workstation
          </button>
        </div>
      </aside>

      {/* ── Main Content Workstation ── */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Navigation Panel */}
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 py-3.5 px-6 sticky top-0 z-10 flex-shrink-0 flex items-center justify-between">
          <div onClick={() => setActiveTab('overview')} className="flex items-center gap-2.5 lg:hidden cursor-pointer hover:opacity-90 transition-opacity">
            <span className="material-symbols-outlined text-[#2563EB] text-2xl font-bold">medical_services</span>
            <div className="flex flex-col text-left">
              <span className="font-headline font-bold text-slate-900 text-xs tracking-wider uppercase leading-none">MedicAssist</span>
              <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Clinical Station</span>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-2">
            <span className="badge-info">Clinical Terminal Ready</span>
            <span className="text-[10px] font-bold text-slate-400">|</span>
            <span className="text-[10px] font-bold text-slate-400">Database Sync Status: Connected</span>
          </div>

          {/* Quick Stats snippet */}
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <span className="text-[9px] uppercase font-bold text-slate-400 block tracking-wider">Today's Load</span>
              <span className="text-xs font-bold text-slate-700">{metrics.upcoming} Pending Appointments</span>
            </div>
            <button
              onClick={() => openPrescriptionWriter()}
              className="px-4 py-2 bg-primary hover:bg-blue-700 text-white rounded-xl font-bold text-xs shadow-sm flex items-center gap-1.5 transition-colors press-effect"
            >
              <span className="material-symbols-outlined text-sm">add_box</span>
              Write Prescription
            </button>
          </div>
        </header>

        {/* Scrollable Dashboard Panel */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 1: OVERVIEW                                          */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-stagger">
              {/* Welcome Banner */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative overflow-hidden">
                <div className="absolute right-0 top-0 w-32 h-32 bg-primary/5 rounded-full -mr-10 -mt-10"></div>
                <div className="flex-1 min-w-0">
                  <h1 className="text-xl font-extrabold text-slate-900 leading-tight">Welcome back, Dr. {currentUser?.full_name?.split(' ').pop()}</h1>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed w-full" style={{ maxWidth: '576px' }}>
                    Medic Assist clinical scheduler is synchronized with patients and admin registries. Verify diagnostics scans, draft prescriptions, and manage schedules.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setActiveTab('appointments')} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition-colors">
                    Appointments Room
                  </button>
                  <button onClick={() => setActiveTab('schedule')} className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs transition-colors">
                    Availability Set
                  </button>
                </div>
              </div>

              {/* Stats Widgets */}
              <section className="grid gap-4 grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
                {[
                  { label: 'Total Schedule', val: metrics.totalAppointments, icon: 'event_note', color: 'text-primary', bg: 'bg-blue-50' },
                  { label: 'Upcoming', val: metrics.upcoming, icon: 'pending_actions', color: 'text-amber-500', bg: 'bg-amber-50' },
                  { label: 'Completed', val: metrics.completed, icon: 'check_circle', color: 'text-emerald-500', bg: 'bg-emerald-50' },
                  { label: 'Active Patients', val: metrics.activePatients, icon: 'groups', color: 'text-purple-500', bg: 'bg-purple-50' },
                  { label: 'AI Diagnostic Logs', val: metrics.aiScans, icon: 'psychology', color: 'text-blue-500', bg: 'bg-indigo-50' },
                  { label: 'Prescriptions', val: metrics.prescriptionActivity, icon: 'medical_services', color: 'text-rose-500', bg: 'bg-rose-50' }
                ].map((stat, i) => (
                  <div key={i} className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm hover-lift flex flex-col justify-between cursor-default">
                    <div className="flex items-center justify-between mb-2">
                      <div className={`w-8 h-8 rounded-lg ${stat.bg} flex items-center justify-center`}>
                        <span className={`material-symbols-outlined text-base ${stat.color}`}>{stat.icon}</span>
                      </div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{stat.label}</span>
                    </div>
                    <div className="text-2xl font-black text-slate-900 mt-2">{stat.val}</div>
                  </div>
                ))}
              </section>

              {/* Grid: Mapped Registry Summaries */}
              <section className="grid gap-6 lg:grid-cols-2">
                {/* Recent Clinic Load */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-primary text-base">clinical_notes</span>
                      Immediate Clinic Workload
                    </h3>
                    <button onClick={() => setActiveTab('appointments')} className="text-xs font-bold text-primary hover:underline">Registry</button>
                  </div>
                  <div className="space-y-3">
                    {appointments.slice(0, 4).map((appt) => (
                      <div key={appt.id} className="flex justify-between items-center bg-slate-50/50 hover:bg-slate-50 border border-slate-100 rounded-xl p-3.5 transition-colors">
                        <div className="min-w-0">
                          <button onClick={() => openPatientChart(appt.patientId)} className="font-bold text-xs text-slate-900 hover:text-primary text-left truncate block focus:outline-none">
                            {appt.patientName}
                          </button>
                          <div className="text-[10px] text-slate-500 mt-0.5">
                            {appt.date} {appt.time} · {appt.notes || 'Routine consult check'}
                          </div>
                        </div>
                        <span className={appt.status === 'completed' ? 'badge-success' : appt.status === 'cancelled' ? 'badge-danger' : 'badge-info'}>
                          {appt.status}
                        </span>
                      </div>
                    ))}
                    {appointments.length === 0 && (
                      <div className="text-center py-6 text-slate-400 text-xs font-medium">No synced appointments in database.</div>
                    )}
                  </div>
                </div>

                {/* AI Diagnostics Audit */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-primary text-base">biotech</span>
                      AI Diagnostics Feed
                    </h3>
                    <button onClick={() => setActiveTab('ai_reports')} className="text-xs font-bold text-primary hover:underline">All Reports</button>
                  </div>
                  <div className="space-y-3">
                    {aiReports.slice(0, 4).map((report, idx) => (
                      <div key={report.id || idx} className="flex items-center justify-between border border-slate-100 rounded-xl p-3.5 bg-slate-50/50">
                        <div className="min-w-0">
                          <div className="font-bold text-xs text-slate-800 truncate capitalize">{report.model_name?.replace('_', ' ')}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5 truncate">{report.outcome_summary}</div>
                        </div>
                        <div className="text-right flex-shrink-0 ml-2">
                          <span className="badge-info">{report.confidence_score}% Conf.</span>
                        </div>
                      </div>
                    ))}
                    {aiReports.length === 0 && (
                      <div className="text-center py-6 text-slate-400 text-xs font-medium">No diagnostics reports registered yet.</div>
                    )}
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 2: APPOINTMENTS REGISTRY                             */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'appointments' && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Appointments Registry</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Filter, search, reschedule and coordinate active consultations.</p>
                </div>
                {/* Search / Filter Controls */}
                <div className="flex flex-wrap md:flex-nowrap gap-2.5 items-center">
                  <div className="relative w-60 flex-shrink-0">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">search</span>
                    <input
                      type="text"
                      placeholder="Search patient..."
                      value={apptSearch}
                      onChange={(e) => setApptSearch(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-primary focus:bg-white transition-all"
                    />
                  </div>
                  <div className="flex bg-slate-100 rounded-xl p-0.5">
                    {['all', 'scheduled', 'completed', 'cancelled'].map(f => (
                      <button
                        key={f}
                        onClick={() => setApptFilter(f)}
                        className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors ${apptFilter === f ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Appointments Datatable */}
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/70 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        <th className="px-5 py-3">Patient Folder</th>
                        <th className="px-5 py-3">Appointment Date</th>
                        <th className="px-5 py-3">Time Slot</th>
                        <th className="px-5 py-3">Reason / Clinical Notes</th>
                        <th className="px-5 py-3">Status</th>
                        <th className="px-5 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {filteredAppointments.map(appt => (
                        <tr key={appt.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-5 py-3.5">
                            <button
                              onClick={() => openPatientChart(appt.patientId)}
                              className="font-bold text-slate-900 hover:text-primary text-left focus:outline-none"
                            >
                              {appt.patientName}
                            </button>
                            <span className="text-[10px] text-slate-400 block mt-0.5">{appt.phone || 'No phone'}</span>
                          </td>
                          <td className="px-5 py-3.5 text-slate-700">{appt.date}</td>
                          <td className="px-5 py-3.5 font-medium text-slate-900">{appt.time}</td>
                          <td className="px-5 py-3.5 text-slate-500 max-w-xs truncate">{appt.notes || 'Routine consultation checkup'}</td>
                          <td className="px-5 py-3.5">
                            <span className={appt.status === 'completed' ? 'badge-success' : appt.status === 'cancelled' ? 'badge-danger' : 'badge-info'}>
                              {appt.status}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right flex items-center justify-end gap-1.5 mt-1 sm:mt-0">
                            <button
                              onClick={() => {
                                setSelectedAppointment(appt);
                                setShowRescheduleModal(true);
                              }}
                              className="p-1 text-slate-400 hover:text-primary hover:bg-slate-100 rounded-lg transition-all"
                              title="Reschedule / Edit"
                            >
                              <span className="material-symbols-outlined text-base">edit_calendar</span>
                            </button>
                            <button
                              onClick={() => openPrescriptionWriter(appt.patientId, appt.id)}
                              className="px-2 py-1 bg-blue-50 text-primary hover:bg-primary hover:text-white rounded-lg text-[10px] font-bold tracking-wider uppercase transition-colors"
                              title="Write Prescription"
                            >
                              Prescribe
                            </button>
                          </td>
                        </tr>
                      ))}
                      {filteredAppointments.length === 0 && (
                        <tr>
                          <td colSpan="6" className="text-center py-12 text-slate-400 text-xs font-semibold">
                            No appointments found matching filters.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 3: PATIENTS CATALOG                                  */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'patients' && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Active Patients Catalog</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Browse active patient health binders, diagnostics, and folder histories.</p>
                </div>
                <div className="relative w-60 flex-shrink-0">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">search</span>
                  <input
                    type="text"
                    placeholder="Search by name..."
                    value={patientSearch}
                    onChange={(e) => setPatientSearch(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-primary focus:bg-white transition-all"
                  />
                </div>
              </div>

              {/* Patients Grid */}
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filteredPatients.map(pat => (
                  <div key={pat.id} className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm hover-lift flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-xl bg-primary-container/20 text-primary flex items-center justify-center font-bold text-sm">
                            {pat.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <button onClick={() => openPatientChart(pat.id)} className="font-bold text-sm text-slate-900 hover:text-primary text-left focus:outline-none">
                              {pat.name}
                            </button>
                            <span className="text-[10px] text-slate-400 block tracking-wide mt-0.5">{pat.phone || 'No phone'}</span>
                          </div>
                        </div>
                        <span className="badge-neutral">{pat.bloodGroup}</span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mt-6 text-xs border-t border-b border-slate-100 py-3.5 my-3.5">
                        <div>
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide block">DOB</span>
                          <span className="font-semibold text-slate-700">{pat.dob}</span>
                        </div>
                        <div>
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide block">Gender</span>
                          <span className="font-semibold text-slate-700 capitalize">{pat.gender}</span>
                        </div>
                      </div>

                      <div>
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide block mb-1">Key Diagnosis History</span>
                        <div className="flex flex-wrap gap-1">
                          {Array.isArray(pat.medicalHistory) && pat.medicalHistory.map((hist, i) => (
                            <span key={i} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[9px] font-semibold">
                              {hist.condition || hist.condition_name || 'Hypertension'}
                            </span>
                          ))}
                          {(!Array.isArray(pat.medicalHistory) || pat.medicalHistory.length === 0) && (
                            <span className="text-slate-400 text-[10px] italic">No active histories recorded</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 mt-6">
                      <button
                        onClick={() => openPatientChart(pat.id)}
                        className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
                      >
                        Clinical Chart
                      </button>
                      <button
                        onClick={() => openPrescriptionWriter(pat.id)}
                        className="flex-1 py-2 bg-primary hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors press-effect"
                      >
                        Write Rx
                      </button>
                    </div>
                  </div>
                ))}
                {filteredPatients.length === 0 && (
                  <div className="col-span-full bg-white border border-slate-200 rounded-2xl p-12 text-center">
                    <span className="material-symbols-outlined text-4xl text-slate-300 mb-2">person_off</span>
                    <p className="text-sm font-semibold text-slate-500">No active patients folder found.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 4: PRESCRIPTIONS CRUD                                */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'prescriptions' && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Clinical Prescriptions CRUD Registry</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Author new prescriptions, edit notes, delete records, and search written history.</p>
                </div>
                <div className="flex gap-2 items-center flex-wrap md:flex-nowrap">
                  <div className="relative w-60 flex-shrink-0">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">search</span>
                    <input
                      type="text"
                      placeholder="Search patient or notes..."
                      value={prescriptionSearch}
                      onChange={(e) => setPrescriptionSearch(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-primary focus:bg-white transition-all"
                    />
                  </div>
                  <button
                    onClick={() => openPrescriptionWriter()}
                    className="px-4 py-2 bg-primary hover:bg-blue-700 text-white rounded-xl font-bold text-xs shadow-sm flex items-center gap-1.5 transition-all press-effect"
                  >
                    <span className="material-symbols-outlined text-sm">add</span>
                    New Prescription
                  </button>
                </div>
              </div>

              {/* Prescription Registry Table */}
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/70 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        <th className="px-5 py-3">Patient</th>
                        <th className="px-5 py-3">Prescribed Date</th>
                        <th className="px-5 py-3">Medicines & Dosage Form</th>
                        <th className="px-5 py-3">Instructions / Notes</th>
                        <th className="px-5 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {filteredPrescriptions.map(pres => {
                        const patName = pres.patients?.users?.full_name || 'Patient';
                        const pMeds = Array.isArray(pres.medicines) ? pres.medicines : JSON.parse(pres.medicines || '[]');

                        return (
                          <tr key={pres.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-5 py-4 font-bold text-slate-900">{patName}</td>
                            <td className="px-5 py-4 text-slate-500">{new Date(pres.created_at).toLocaleDateString()}</td>
                            <td className="px-5 py-4">
                              <div className="space-y-1">
                                {pMeds.map((m, i) => (
                                  <div key={i} className="font-semibold text-slate-800">
                                    💊 {m.medicine_name || m.name} <span className="text-[10px] text-slate-400 font-medium">({m.dosage} · {m.timing} · {m.duration})</span>
                                  </div>
                                ))}
                              </div>
                            </td>
                            <td className="px-5 py-4 text-slate-500 max-w-xs truncate">{pres.notes || 'None'}</td>
                            <td className="px-5 py-4 text-right flex items-center justify-end gap-1 mt-1 sm:mt-0">
                              <button
                                onClick={() => openPrescriptionEditor(pres)}
                                className="p-1.5 text-slate-400 hover:text-primary hover:bg-slate-100 rounded-lg transition-all"
                                title="Edit Prescription"
                              >
                                <span className="material-symbols-outlined text-base">edit</span>
                              </button>
                              <button
                                onClick={() => handleDeletePrescription(pres.id)}
                                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                title="Delete Prescription"
                              >
                                <span className="material-symbols-outlined text-base">delete</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                      {filteredPrescriptions.length === 0 && (
                        <tr>
                          <td colSpan="5" className="text-center py-12 text-slate-400 text-xs font-semibold">
                            No prescriptions written yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 5: AI DIAGNOSTICS LOGS                               */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'ai_reports' && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <h2 className="text-base font-bold text-slate-900">AI Diagnostic Prediction Reports</h2>
                <p className="text-xs text-slate-500 mt-0.5">Audit patient AI scans, review neural network prediction metrics and confidence scores.</p>
              </div>

              {/* AI Reports Table */}
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/70 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        <th className="px-5 py-3">Patient Name</th>
                        <th className="px-5 py-3">Diagnostic Model Type</th>
                        <th className="px-5 py-3">Outcome Summary Result</th>
                        <th className="px-5 py-3">Date-Time Stamp</th>
                        <th className="px-5 py-3 text-right">Confidence Level</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {aiReports.map((report, idx) => {
                        const patName = report.patients?.users?.full_name || 'Patient';
                        const score = parseFloat(report.confidence_score || 0);
                        const progressBg = score >= 90 ? 'bg-emerald-500' : score >= 75 ? 'bg-amber-500' : 'bg-rose-500';

                        return (
                          <tr key={report.id || idx} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-5 py-4 font-bold text-slate-900">
                              <button onClick={() => openPatientChart(report.patient_id)} className="hover:text-primary focus:outline-none text-left">
                                {patName}
                              </button>
                            </td>
                            <td className="px-5 py-4 text-slate-600 font-medium capitalize">{report.model_name?.replace('_', ' ')}</td>
                            <td className="px-5 py-4 text-slate-700 font-semibold">{report.outcome_summary}</td>
                            <td className="px-5 py-4 text-slate-400">{new Date(report.created_at).toLocaleString()}</td>
                            <td className="px-5 py-4 text-right">
                              <div className="flex items-center justify-end gap-3.5">
                                <span className="font-bold text-slate-700">{score}%</span>
                                <div className="w-20 bg-slate-100 rounded-full h-1.5 overflow-hidden hidden sm:block">
                                  <div className={`h-full ${progressBg}`} style={{ width: `${score}%` }}></div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                      {aiReports.length === 0 && (
                        <tr>
                          <td colSpan="5" className="text-center py-12 text-slate-400 text-xs font-semibold">
                            No active AI prediction records registered.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 6: SCHEDULE CONFIGURATION                            */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'schedule' && (
            <div className="space-y-6 animate-fade-in max-w-3xl mx-auto">
              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm">
                <h2 className="text-base font-bold text-slate-900">Availability & Work Hours Manager</h2>
                <p className="text-xs text-slate-500 mt-0.5">Toggle active practice slots and configure daily shift limits.</p>
              </div>

              {/* Working days schedule editor */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                {Object.keys(scheduleForm.workingDays).map((day) => {
                  const item = scheduleForm.workingDays[day];
                  return (
                    <div key={day} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                      <div className="flex items-center gap-3.5">
                        <input
                          type="checkbox"
                          checked={item.active}
                          onChange={(e) => {
                            const updated = { ...scheduleForm.workingDays };
                            updated[day].active = e.target.checked;
                            setScheduleForm({ workingDays: updated });
                          }}
                          className="h-4 w-4 text-primary rounded border-slate-300 focus:ring-primary"
                          id={`sched-${day}`}
                        />
                        <label htmlFor={`sched-${day}`} className="font-bold text-sm text-slate-800 capitalize select-none cursor-pointer w-24">
                          {day}
                        </label>
                      </div>

                      {item.active ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="e.g. 09:00 AM"
                            value={item.start || '09:00 AM'}
                            onChange={(e) => {
                              const updated = { ...scheduleForm.workingDays };
                              updated[day].start = e.target.value;
                              setScheduleForm({ workingDays: updated });
                            }}
                            className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 text-center w-28 focus:outline-none focus:border-primary"
                          />
                          <span className="text-slate-400 text-xs font-semibold">to</span>
                          <input
                            type="text"
                            placeholder="e.g. 05:00 PM"
                            value={item.end || '05:00 PM'}
                            onChange={(e) => {
                              const updated = { ...scheduleForm.workingDays };
                              updated[day].end = e.target.value;
                              setScheduleForm({ workingDays: updated });
                            }}
                            className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 text-center w-28 focus:outline-none focus:border-primary"
                          />
                        </div>
                      ) : (
                        <span className="text-slate-400 text-xs italic font-medium">Practice closed for appointments</span>
                      )}
                    </div>
                  );
                })}

                <div className="pt-4 border-t border-slate-100 flex justify-end">
                  <button
                    onClick={handleSaveSchedule}
                    disabled={saving}
                    className="px-5 py-2.5 bg-primary hover:bg-blue-700 text-white rounded-xl font-bold text-xs shadow-sm transition-all disabled:opacity-70 press-effect"
                  >
                    {saving ? 'Synchronizing schedule...' : 'Synchronize Schedule'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ──────────────────────────────────────────────────────── */}
          {/* TAB 7: PROFILE SETTINGS                                  */}
          {/* ──────────────────────────────────────────────────────── */}
          {activeTab === 'profile' && (
            <div className="space-y-6 animate-fade-in max-w-3xl mx-auto">
              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm">
                <h2 className="text-base font-bold text-slate-900">Workstation Profile Settings</h2>
                <p className="text-xs text-slate-500 mt-0.5">Customize specialization info, experience levels, and clinic details.</p>
              </div>

              <form onSubmit={handleSaveProfile} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
                {/* Profile Picture Uploader */}
                <div className="flex flex-col sm:flex-row gap-5 items-center bg-slate-50 p-5 rounded-2xl border border-slate-200/60">
                  <div className="h-20 w-20 rounded-2xl overflow-hidden ring-4 ring-primary/10 flex-shrink-0 bg-white border border-slate-200 flex items-center justify-center">
                    <img 
                      src={profileForm.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(profileForm.fullName || 'Doctor')}&size=100&background=2563EB&color=ffffff`} 
                      alt="Doctor Profile Preview" 
                      className="w-full h-full object-cover" 
                    />
                  </div>
                  <div className="space-y-2 flex-grow text-center sm:text-left">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Profile Picture</span>
                    <p className="text-[11px] text-slate-500">Upload a professional high-resolution JPG or PNG clinical headshot.</p>
                    
                    <div className="flex gap-3 justify-center sm:justify-start items-center">
                      <input
                        type="file"
                        accept="image/*"
                        id="doctor-profile-pic-upload"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            if (file.size > 2 * 1024 * 1024) {
                              toast.warning("Profile picture must be under 2MB.");
                              return;
                            }
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setProfileForm(prev => ({ ...prev, profileImage: reader.result }));
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                      <label
                        htmlFor="doctor-profile-pic-upload"
                        className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl font-bold text-xs cursor-pointer shadow-sm transition-all"
                      >
                        Upload Picture
                      </label>
                      {profileForm.profileImage && (
                        <button
                          type="button"
                          onClick={() => setProfileForm(prev => ({ ...prev, profileImage: '' }))}
                          className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl font-bold text-xs transition-all"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Full Name</label>
                    <input
                      type="text"
                      required
                      value={profileForm.fullName}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, fullName: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Practice Phone</label>
                    <input
                      type="text"
                      required
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Medical Specialty</label>
                    <input
                      type="text"
                      required
                      value={profileForm.specialty}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, specialty: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">License Certificate ID</label>
                    <input
                      type="text"
                      required
                      value={profileForm.licenseNumber}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, licenseNumber: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Practice Qualifications</label>
                    <input
                      type="text"
                      placeholder="e.g. MD, MBBS, FACC"
                      required
                      value={profileForm.qualifications}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, qualifications: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Years of Clinical Experience</label>
                    <input
                      type="text"
                      placeholder="e.g. 12 Years"
                      required
                      value={profileForm.experience}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, experience: e.target.value }))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Professional Biography</label>
                  <textarea
                    rows={4}
                    required
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, bio: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-primary resize-none"
                  />
                </div>

                <div className="flex justify-end pt-2 border-t border-slate-100">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2.5 bg-primary hover:bg-blue-700 text-white rounded-xl font-bold text-xs shadow-sm transition-all disabled:opacity-75 press-effect"
                  >
                    {saving ? 'Synchronizing profile...' : 'Synchronize Profile'}
                  </button>
                </div>
              </form>
            </div>
          )}

        </div>
      </main>

      {/* ──────────────────────────────────────────────────────── */}
      {/* MODAL 1: APPOINTMENT STATUS & NOTES / RESCHEDULE         */}
      {/* ──────────────────────────────────────────────────────── */}
      {showRescheduleModal && selectedAppointment && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full shadow-clinical-xl overflow-hidden p-6 space-y-5" style={{ width: '480px', maxWidth: '100%', flexShrink: 0 }}>
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-base">edit_calendar</span>
                Manage Appointment Slot
              </h3>
              <button onClick={closeModals} className="text-slate-400 hover:text-slate-600">
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.target;
                const status = form.status.value;
                const notes = form.notes.value;
                const dateVal = form.rescheduleDate.value;
                handleUpdateAppointment(selectedAppointment.id, status, notes, dateVal ? new Date(dateVal).toISOString() : null);
              }}
              className="space-y-4 text-xs"
            >
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Appointment Status</label>
                <select
                  name="status"
                  defaultValue={selectedAppointment.status}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:border-primary"
                >
                  <option value="scheduled">Scheduled (Pending)</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Reschedule Date & Time Slot</label>
                <input
                  type="datetime-local"
                  name="rescheduleDate"
                  defaultValue={selectedAppointment.dateRaw ? selectedAppointment.dateRaw.substring(0, 16) : ''}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:border-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Clinical Reasoning / Notes</label>
                <textarea
                  name="notes"
                  rows={3}
                  defaultValue={selectedAppointment.notes}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:border-primary resize-none placeholder-slate-400"
                  placeholder="Record symptoms observations, medicines check warnings, or reasons for reschedule blocks..."
                />
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-slate-100">
                <button type="button" onClick={closeModals} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-4 py-2 bg-primary hover:bg-blue-700 text-white rounded-xl font-bold transition-colors shadow-sm disabled:opacity-75">
                  {saving ? 'Saving changes...' : 'Save Settings'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────── */}
      {/* MODAL 2: COMPREHENSIVE PATIENT CLINICAL FOLDER           */}
      {/* ──────────────────────────────────────────────────────── */}
      {showPatientModal && selectedPatient && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-4xl w-full h-[90vh] sm:h-[80vh] shadow-clinical-xl overflow-hidden flex flex-col" style={{ width: '896px', maxWidth: '100%', flexShrink: 0 }}>
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center font-headline font-black text-sm">
                  {selectedPatient.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{selectedPatient.name}</h3>
                  <span className="text-[10px] text-slate-400 font-bold block mt-0.5">Blood Group: {selectedPatient.bloodGroup} · Gender: <span className="capitalize">{selectedPatient.gender}</span> · DOB: {selectedPatient.dob}</span>
                </div>
              </div>
              <button onClick={closeModals} className="text-slate-400 hover:text-slate-600 bg-white border border-slate-200 p-1.5 rounded-xl shadow-sm hover:bg-slate-50 transition-colors">
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            </div>

            {/* Modal Body Scroll */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs text-slate-600 bg-slate-50/30">
              <div className="grid gap-6 md:grid-cols-2">
                {/* Panel left: Info binders */}
                <div className="space-y-6">
                  {/* Demographic & Contact profile */}
                  <div className="bg-white border border-slate-200 p-4.5 rounded-2xl shadow-sm space-y-2.5">
                    <h4 className="font-bold text-slate-800 border-b border-slate-100 pb-2 mb-2 flex items-center gap-1.5"><span className="material-symbols-outlined text-primary text-base">contact_phone</span> Demographics & Contacts</h4>
                    <div className="grid grid-cols-2 gap-3 leading-relaxed">
                      <div><span className="text-[10px] text-slate-400 block font-bold">Phone Number</span><span className="font-semibold text-slate-700">{selectedPatient.phone}</span></div>
                      <div><span className="text-[10px] text-slate-400 block font-bold">Emergency Alert</span><span className="font-semibold text-slate-700">{selectedPatient.emergencyContact}</span></div>
                      <div className="col-span-2"><span className="text-[10px] text-slate-400 block font-bold">Residential Address</span><span className="font-semibold text-slate-700">{selectedPatient.address}</span></div>
                    </div>
                  </div>

                  {/* Medical History */}
                  <div className="bg-white border border-slate-200 p-4.5 rounded-2xl shadow-sm space-y-2">
                    <h4 className="font-bold text-slate-800 border-b border-slate-100 pb-2 mb-2 flex items-center gap-1.5"><span className="material-symbols-outlined text-primary text-base">history_edu</span> Key Clinical Histories</h4>
                    <div className="space-y-2">
                      {selectedPatient.medicalHistory.map((hist, i) => (
                        <div key={i} className="flex justify-between items-center bg-slate-50 border border-slate-100 p-2.5 rounded-lg">
                          <span className="font-bold text-slate-800">{hist.condition || hist.condition_name || 'Hypertension'}</span>
                          <span className="text-[10px] text-slate-400 font-bold">{hist.diagnosed_date || hist.diagnosedDate || '2023'}</span>
                        </div>
                      ))}
                      {selectedPatient.medicalHistory.length === 0 && (
                        <div className="text-slate-400 italic text-[11px] py-1">No chronic history records registered.</div>
                      )}
                    </div>
                  </div>

                  {/* Prescription logs */}
                  <div className="bg-white border border-slate-200 p-4.5 rounded-2xl shadow-sm space-y-2">
                    <h4 className="font-bold text-slate-800 border-b border-slate-100 pb-2 mb-2 flex items-center gap-1.5"><span className="material-symbols-outlined text-primary text-base">pill</span> Written Prescription Charts</h4>
                    <div className="space-y-2">
                      {selectedPatient.prescriptions.map((pr, i) => {
                        const pMeds = Array.isArray(pr.medicines) ? pr.medicines : JSON.parse(pr.medicines || '[]');
                        return (
                          <div key={i} className="bg-slate-50/50 border border-slate-100 p-3 rounded-xl space-y-1.5">
                            <div className="flex justify-between text-[10px] text-slate-400 font-bold border-b border-slate-100 pb-1">
                              <span>Prescribed By Chen</span>
                              <span>{new Date(pr.created_at).toLocaleDateString()}</span>
                            </div>
                            <div className="space-y-1">
                              {pMeds.map((m, idx) => (
                                <div key={idx} className="font-semibold text-slate-700">
                                  💊 {m.medicine_name || m.name} <span className="text-[10px] text-slate-400 font-normal">({m.dosage} · {m.timing})</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                      {selectedPatient.prescriptions.length === 0 && (
                        <div className="text-slate-400 italic text-[11px] py-1">No prescription logs wrote for this patient.</div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Panel Right: AI Scans & uploaded scans */}
                <div className="space-y-6">
                  {/* AI Predictions */}
                  <div className="bg-white border border-slate-200 p-4.5 rounded-2xl shadow-sm space-y-2">
                    <h4 className="font-bold text-slate-800 border-b border-slate-100 pb-2 mb-2 flex items-center gap-1.5"><span className="material-symbols-outlined text-primary text-base">psychology</span> AI Medical Scans Registry</h4>
                    <div className="space-y-2">
                      {selectedPatient.aiScans.map((scan, i) => (
                        <div key={i} className="flex justify-between items-center border border-slate-100 p-2.5 rounded-xl bg-slate-50/50">
                          <div>
                            <span className="font-bold text-slate-800 block capitalize">{scan.model_name?.replace('_', ' ')}</span>
                            <span className="text-[10px] text-slate-400 leading-none">{scan.outcome_summary}</span>
                          </div>
                          <span className="badge-info text-[9px]">{scan.confidence_score}% Conf.</span>
                        </div>
                      ))}
                      {selectedPatient.aiScans.length === 0 && (
                        <div className="text-slate-400 italic text-[11px] py-1">No diagnostics history records.</div>
                      )}
                    </div>
                  </div>

                  {/* Radiography uploaded scans */}
                  <div className="bg-white border border-slate-200 p-4.5 rounded-2xl shadow-sm space-y-3">
                    <h4 className="font-bold text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-1.5"><span className="material-symbols-outlined text-primary text-base">visibility</span> Radiography Images Folder</h4>
                    <div className="grid grid-cols-3 gap-2">
                      {selectedPatient.images.map((img, i) => (
                        <div key={i} className="relative group rounded-xl overflow-hidden border border-slate-200 h-20 bg-slate-100 cursor-pointer">
                          <img src={img.image_url} alt="clinical scan" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <span className="material-symbols-outlined text-white text-base">zoom_in</span>
                          </div>
                        </div>
                      ))}
                      {selectedPatient.images.length === 0 && (
                        <div className="col-span-3 text-slate-400 italic text-[11px] py-2 text-center">
                          No uploaded clinical scans (X-Ray/fundus) in folder.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Bottom */}
            <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-2 bg-slate-50/50 flex-shrink-0">
              <button onClick={closeModals} className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold transition-colors shadow-sm">
                Close Folder
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────── */}
      {/* MODAL 3: PRESCRIPTION WRITER & CRUD RECIPE               */}
      {/* ──────────────────────────────────────────────────────── */}
      {showPrescriptionModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full max-h-[90vh] shadow-clinical-xl overflow-hidden flex flex-col" style={{ width: '512px', maxWidth: '100%', flexShrink: 0 }}>
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 flex-shrink-0">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-base">medical_services</span>
                {isWriteMode ? 'Create New Clinical Prescription' : 'Edit Prescriptions CRUD Record'}
              </h3>
              <button onClick={closeModals} className="text-slate-400 hover:text-slate-600 bg-white border border-slate-200 p-1.5 rounded-xl shadow-sm hover:bg-slate-50 transition-colors">
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            </div>

            {/* Prescription Form Scroll */}
            <form onSubmit={handleSavePrescription} className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
              {/* Select Patient */}
              {isWriteMode ? (
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Select Patient Folder</label>
                  <select
                    required
                    value={prescriptionForm.patientId}
                    onChange={(e) => {
                      const pId = e.target.value;
                      const appt = appointments.find(a => a.patientId === pId);
                      setPrescriptionForm(prev => ({ ...prev, patientId: pId, appointmentId: appt ? appt.id : '' }));
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:border-primary text-xs"
                  >
                    <option value="">-- Choose active patient --</option>
                    {patients.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide block">Patient Folder</label>
                  <span className="font-bold text-sm text-slate-950 block bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                    {patients.find(p => p.id === prescriptionForm.patientId)?.name || 'Marcus Vane'}
                  </span>
                </div>
              )}

              {/* Dynamic Medicine Rows */}
              <div className="space-y-3.5">
                <div className="flex justify-between items-center border-b border-slate-100 pb-1.5">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Medicines Recipe & Dosages</label>
                  <button
                    type="button"
                    onClick={addMedicineRow}
                    className="text-primary hover:text-blue-700 font-bold text-[10px] uppercase tracking-wide flex items-center gap-0.5"
                  >
                    <span className="material-symbols-outlined text-[14px]">add_circle</span> Add Medicine
                  </button>
                </div>

                <div className="space-y-2.5">
                  {prescriptionForm.medicinesList.map((row, idx) => (
                    <div key={idx} className="flex gap-2 items-center flex-wrap sm:flex-nowrap border border-slate-100 bg-slate-50/30 p-2.5 rounded-xl">
                      {/* Medicine Search Select Dropdown */}
                      <select
                        required
                        value={row.name}
                        onChange={(e) => handleMedicineRowChange(idx, 'name', e.target.value)}
                        className="flex-1 min-w-[140px] bg-slate-50 border border-slate-200 rounded-lg p-2 text-[11px] focus:outline-none focus:border-primary"
                      >
                        <option value="">-- Medicine name --</option>
                        {medicines.map(m => (
                          <option key={m.id} value={m.name}>{m.name} ({m.category})</option>
                        ))}
                      </select>

                      <input
                        type="text"
                        required
                        placeholder="Dose (e.g. 500mg)"
                        value={row.dosage}
                        onChange={(e) => handleMedicineRowChange(idx, 'dosage', e.target.value)}
                        className="w-24 bg-slate-50 border border-slate-200 rounded-lg p-2 text-[11px] focus:outline-none focus:border-primary"
                      />

                      <input
                        type="text"
                        required
                        placeholder="Timing (e.g. 1-0-1)"
                        value={row.timing}
                        onChange={(e) => handleMedicineRowChange(idx, 'timing', e.target.value)}
                        className="w-24 bg-slate-50 border border-slate-200 rounded-lg p-2 text-[11px] focus:outline-none focus:border-primary"
                      />

                      <input
                        type="text"
                        required
                        placeholder="Days (7 days)"
                        value={row.duration}
                        onChange={(e) => handleMedicineRowChange(idx, 'duration', e.target.value)}
                        className="w-20 bg-slate-50 border border-slate-200 rounded-lg p-2 text-[11px] focus:outline-none focus:border-primary"
                      />

                      {prescriptionForm.medicinesList.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeMedicineRow(idx)}
                          className="text-slate-400 hover:text-red-500 p-1 flex items-center justify-center"
                        >
                          <span className="material-symbols-outlined text-base">delete</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Instructions & Clinical Notes</label>
                <textarea
                  required
                  rows={3}
                  value={prescriptionForm.notes}
                  onChange={(e) => setPrescriptionForm(prev => ({ ...prev, notes: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:border-primary resize-none placeholder-slate-400"
                  placeholder="e.g. Take medicines after standard meals. Limit exertion tasks."
                />
              </div>

              {/* Modal footer button */}
              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2 flex-shrink-0">
                <button type="button" onClick={closeModals} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-5 py-2 bg-primary hover:bg-blue-700 text-white rounded-xl font-bold transition-colors shadow-sm disabled:opacity-75">
                  {saving ? 'Saving changes...' : 'Submit Prescription'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
