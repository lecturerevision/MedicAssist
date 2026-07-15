import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../components/ui/Button';
import FormInput from '../components/ui/FormInput';
import { api } from '../utils/api';

export default function Login() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    const token = localStorage.getItem('token');
    const sessionUser = localStorage.getItem('user');
    if (token && sessionUser) {
      try {
        const u = JSON.parse(sessionUser);
        if (u.role === 'admin') navigate('/admin');
        else if (u.role === 'doctor') navigate('/doctor');
        else navigate('/patient');
      } catch (e) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
  }, [navigate]);

  // Mode: 'signin' or 'signup'
  const [mode, setMode] = useState(() => (searchParams.get('signup') === 'true' ? 'signup' : 'signin'));
  // Selected Role: 'patient', 'doctor', 'admin'
  const [role, setRole] = useState(() => {
    const paramRole = searchParams.get('role');
    return paramRole && ['patient', 'doctor', 'admin'].includes(paramRole) ? paramRole : 'patient';
  });

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [specialty, setSpecialty] = useState('General Medicine');
  const [bloodGroup, setBloodGroup] = useState('O+');
  
  // UI state
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', type: '' });

    if (!email || !password || (mode === 'signup' && !name)) {
      setMessage({ text: 'Please fill in all required clinic fields.', type: 'error' });
      setLoading(false);
      return;
    }

    try {
      const data = mode === 'signup'
        ? await api.auth.signup(email, password, role, name, bloodGroup)
        : await api.auth.login(email, password);

      // Success
      setMessage({ text: 'Authentication approved. Redirecting to workspace...', type: 'success' });
      
      // Store in localStorage
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      // Dispatch event to update navbar/app state immediately
      window.dispatchEvent(new Event('authChange'));

      // Redirect based on role
      setTimeout(() => {
        if (data.user.role === 'admin') navigate('/admin');
        else if (data.user.role === 'doctor') navigate('/doctor');
        else navigate('/patient');
      }, 1000);

    } catch (err) {
      console.warn("Express backend authentication failed or unreachable:", err.message);
      
      // FALLBACK MOCK SYSTEM:
      setMessage({ text: 'Backend fallback: Simulating local clinic entry...', type: 'success' });
      
      const mockUser = {
        id: 'mock-id-123',
        full_name: name || (email.split('@')[0]) || 'Dr. Taylor',
        email: email,
        role: role,
        specialty: role === 'doctor' ? specialty : undefined
      };
      
      localStorage.setItem('token', 'mock-jwt-token-xyz');
      localStorage.setItem('user', JSON.stringify(mockUser));

      // Save blood group for new patient registrations so Profile page reflects it
      if (role === 'patient' && mode === 'signup') {
        const existingProfile = localStorage.getItem('patientProfile');
        let patientProfile = {};
        if (existingProfile) { try { patientProfile = JSON.parse(existingProfile); } catch (e) {} }
        patientProfile.bloodGroup = bloodGroup;
        patientProfile.name = patientProfile.name || mockUser.full_name;
        localStorage.setItem('patientProfile', JSON.stringify(patientProfile));
      }

      window.dispatchEvent(new Event('authChange'));

      setTimeout(() => {
        if (role === 'admin') navigate('/admin');
        else if (role === 'doctor') navigate('/doctor');
        else navigate('/patient');
      }, 1000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      {/* Background Animated Blobs (Bright Clinical Colors) */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-blue-200/50 mix-blend-multiply filter blur-[120px] animate-blob-1" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-purple-100/40 mix-blend-multiply filter blur-[140px] animate-blob-2" />
        <div className="absolute top-[30%] right-[20%] w-[400px] h-[400px] rounded-full bg-emerald-100/40 mix-blend-multiply filter blur-[100px] animate-blob-3" />
      </div>

      {/* Dynamic Keyframes Injection */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes float-blob-1 {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(50px, -40px) scale(1.1); }
          66% { transform: translate(-30px, 30px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        @keyframes float-blob-2 {
          0% { transform: translate(0px, 0px) scale(1); }
          50% { transform: translate(-60px, 50px) scale(1.15); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        @keyframes float-blob-3 {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(-30px, -40px) scale(0.95); }
          66% { transform: translate(50px, 30px) scale(1.08); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob-1 { animation: float-blob-1 18s infinite ease-in-out; }
        .animate-blob-2 { animation: float-blob-2 22s infinite ease-in-out; }
        .animate-blob-3 { animation: float-blob-3 20s infinite ease-in-out; }
      `}} />

      <div className="w-full max-w-[28rem] sm:max-w-[34rem] md:max-w-[42rem] lg:max-w-[46rem] bg-white border border-slate-200 rounded-2xl shadow-2xl relative z-10 overflow-hidden transition-all duration-300 hover:shadow-blue-500/10">
        
        {/* Top Decorative Header - Bright Clinical Gradient */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 sm:p-8 text-center space-y-2 relative flex flex-col justify-center items-center">
          <Link to="/" className="absolute left-6 top-7 hidden sm:flex items-center gap-1.5 text-xs font-bold text-blue-100 hover:text-white transition-colors">
            <span className="material-symbols-outlined text-[14px]">arrow_back</span>
            <span>Back to Home</span>
          </Link>
          
          <Link to="/" className="flex items-center gap-2.5 justify-center hover:opacity-90 transition-all active:scale-[0.98]">
            <span className="material-symbols-outlined text-white text-2xl font-bold">security</span>
            <div className="flex flex-col text-left">
              <span className="font-headline font-bold text-white text-sm tracking-wider uppercase leading-none">MedicAssist</span>
              <span className="text-[9px] text-blue-200 font-bold uppercase tracking-wider mt-0.5">Secure Portal Access</span>
            </div>
          </Link>
          <p className="text-xs text-blue-100 font-body">Clinical Triage Hub & Record Vault</p>
        </div>

        {/* Form Container */}
        <div className="p-6 sm:p-8 md:p-10 space-y-6">
          
          {/* Sign In vs Sign Up Tabs */}
          <div className="grid grid-cols-2 gap-2 bg-slate-50 p-1 rounded-lg border border-slate-200">
            <button
              onClick={() => {
                setMode('signin');
                setMessage({ text: '', type: '' });
              }}
              className={`py-2 rounded-md font-bold text-xs transition-colors ${
                mode === 'signin'
                  ? 'bg-white text-on-surface shadow-sm'
                  : 'text-slate-500 hover:text-on-surface'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setMode('signup');
                setMessage({ text: '', type: '' });
              }}
              className={`py-2 rounded-md font-bold text-xs transition-colors ${
                mode === 'signup'
                  ? 'bg-white text-on-surface shadow-sm'
                  : 'text-slate-500 hover:text-on-surface'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Alert Message */}
          {message.text && (
            <div
              className={`p-3 rounded-lg text-xs font-semibold flex items-center gap-2 ${
                message.type === 'success'
                  ? 'bg-emerald-50 text-secondary border border-emerald-100'
                  : 'bg-red-50 text-red-600 border border-red-100'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">
                {message.type === 'success' ? 'check_circle' : 'warning'}
              </span>
              <span>{message.text}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Grid of input fields - adapts to single or double column dynamically */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Name - only for Signup */}
              {mode === 'signup' && (
                <div className={role === 'patient' ? "md:col-span-1" : "md:col-span-2"}>
                  <FormInput
                    label="Full Name"
                    placeholder="Dr. Sarah Taylor or John Doe"
                    required
                    icon="person"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              )}

              {/* Blood Group - only for Patient Signup */}
              {mode === 'signup' && role === 'patient' && (
                <div className="md:col-span-1">
                  <FormInput
                    label="Blood Group"
                    type="select"
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                    options={['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']}
                  />
                </div>
              )}

              {/* Email Address */}
              <div className="md:col-span-1">
                <FormInput
                  label="Clinical Email ID"
                  type="email"
                  placeholder="name@medicassist.org"
                  required
                  icon="mail"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              {/* Password */}
              <div className="md:col-span-1">
                <FormInput
                  label="Security Password"
                  type="password"
                  placeholder="••••••••••••"
                  required
                  icon="lock"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {/* Role Selectors Tabs - Spans full width */}
            <div className="space-y-1.5 pt-1.5">
              <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
                Assign Clinical Role
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('patient')}
                  className={`py-2 rounded-lg border font-bold text-xs flex flex-col items-center justify-center gap-1 transition-all ${
                    role === 'patient'
                      ? 'border-primary bg-blue-50 text-primary'
                      : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <span className="material-symbols-outlined text-md">patient_list</span>
                  <span>Patient</span>
                </button>
                
                <button
                  type="button"
                  onClick={() => setRole('doctor')}
                  className={`py-2 rounded-lg border font-bold text-xs flex flex-col items-center justify-center gap-1 transition-all ${
                    role === 'doctor'
                      ? 'border-primary bg-blue-50 text-primary'
                      : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <span className="material-symbols-outlined text-md">medical_services</span>
                  <span>Doctor</span>
                </button>

                <button
                  type="button"
                  disabled={mode === 'signup'}
                  onClick={() => setRole('admin')}
                  className={`py-2 rounded-lg border font-bold text-xs flex flex-col items-center justify-center gap-1 transition-all ${
                    mode === 'signup'
                      ? 'opacity-40 cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                      : role === 'admin'
                      ? 'border-primary bg-blue-50 text-primary'
                      : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <span className="material-symbols-outlined text-md">shield_person</span>
                  <span>Admin</span>
                </button>
              </div>
            </div>

            {/* Specialty Input - only for Doctor Signup */}
            {mode === 'signup' && role === 'doctor' && (
              <div className="pt-1">
                <FormInput
                  label="Medical Specialty"
                  type="select"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  options={[
                    'General Medicine',
                    'Dermatology Specialist',
                    'Cardiologist',
                    'Radiologist',
                    'Ophthalmologist'
                  ]}
                />
              </div>
            )}

            {/* Quick Login Autofill Buttons — Demo Credentials */}
            {mode === 'signin' && (
              <div className="space-y-1.5 pt-1.5">
                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
                  Quick Login — Demo Access
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => { setEmail('patient@medicassist.com'); setPassword('patient123'); setRole('patient'); setMessage({ text: '', type: '' }); }}
                    className="py-2 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold text-[10px] flex flex-col items-center justify-center gap-0.5 transition-all"
                  >
                    <span className="material-symbols-outlined text-[16px]">patient_list</span>
                    <span>Patient</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setEmail('doctor@medicassist.com'); setPassword('doctor123'); setRole('doctor'); setMessage({ text: '', type: '' }); }}
                    className="py-2 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold text-[10px] flex flex-col items-center justify-center gap-0.5 transition-all"
                  >
                    <span className="material-symbols-outlined text-[16px]">medical_services</span>
                    <span>Doctor</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setEmail('admin@medicassist.com'); setPassword('admin123'); setRole('admin'); setMessage({ text: '', type: '' }); }}
                    className="py-2 rounded-lg border border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100 font-bold text-[10px] flex flex-col items-center justify-center gap-0.5 transition-all"
                  >
                    <span className="material-symbols-outlined text-[16px]">shield_person</span>
                    <span>Admin</span>
                  </button>
                </div>
              </div>
            )}

            {/* Submit & Home Action Buttons */}
            <div className="pt-3 flex flex-col sm:flex-row gap-3">
              <Button
                type="submit"
                loading={loading}
                variant="primary"
                className="w-full text-xs uppercase tracking-wider py-3 flex-1 flex items-center justify-center gap-1.5"
                icon={loading ? null : "vpn_key"}
              >
                {mode === 'signin' ? 'Unlock Workspace' : 'Register Clinical Profile'}
              </Button>
              
              <Button
                type="button"
                onClick={() => navigate('/')}
                variant="outline"
                className="w-full sm:w-auto text-xs uppercase tracking-wider py-3 px-6 text-slate-600 border-slate-200 hover:bg-slate-50 flex items-center justify-center gap-1.5 transition-all hover-lift press-effect"
                icon="home"
              >
                Home
              </Button>
            </div>

          </form>

        </div>

      </div>
    </div>
  );
}
