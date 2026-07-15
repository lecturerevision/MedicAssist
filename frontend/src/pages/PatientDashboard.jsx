import { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';

// Patient Sub-pages
import PatientOverview from '../components/patient/PatientOverview';
import PatientAppointments from '../components/patient/PatientAppointments';
import PatientPharmacy from '../components/patient/PatientPharmacy';
import PatientAICenter from '../components/patient/PatientAICenter';
import PatientExercise from '../components/patient/PatientExercise';
import PatientExerciseCounter from '../components/patient/PatientExerciseCounter';
import PatientProfile from '../components/patient/PatientProfile';
import PatientChatbot from '../components/patient/PatientChatbot';
import PatientEmergency from '../components/patient/PatientEmergency';
import PatientCheckout from '../components/patient/PatientCheckout';
import PatientBookAppointment from '../components/patient/PatientBookAppointment';
import PatientCart from '../components/patient/PatientCart';

export default function PatientDashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Upcoming Appointment', message: 'Dr. Sarah Chen - Cardiology', time: 'Tomorrow, 2:00 PM', type: 'event', read: false },
    { id: 2, title: 'Medicine Reminder', message: 'Amoxicillin 500mg - Take 1 tablet after meals.', time: 'Due in 30 mins', type: 'medication', read: false }
  ]);
  const unreadCount = notifications.filter(n => !n.read).length;

  const [cartItems, setCartItems] = useState([]);
  const cartCount = cartItems.reduce((acc, i) => acc + i.qty, 0);
  const cartTotal = cartItems.reduce((acc, i) => acc + (i.price * i.qty), 0);

  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('patientProfile');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (parseErr) {
        console.warn('Failed to parse patient profile:', parseErr.message);
      }
    }
    
    // Try to fallback to logged-in user info
    const loggedInUserStr = localStorage.getItem('user');
    if (loggedInUserStr) {
      try {
        const loggedInUser = JSON.parse(loggedInUserStr);
        if (loggedInUser.role === 'patient') {
          return { name: loggedInUser.full_name || loggedInUser.name || "Patient" };
        }
      } catch (parseErr) {
        console.warn('Failed to parse user data:', parseErr.message);
      }
    }

    return { name: "John Doe" };
  });

  const [profilePic, setProfilePic] = useState(() => {
    const customPic = localStorage.getItem('patientProfilePic');
    if (customPic) return customPic;
    const name = profile?.name || "John Doe";
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&size=100&background=c7d2fe&color=3730a3`;
  });

  useEffect(() => {
    const handleAppointmentsUpdated = () => {
      setNotifications(prev => [
        { id: Date.now(), title: 'Appointment Updated', message: 'Your appointment schedule has been modified.', time: 'Just now', type: 'event', read: false },
        ...prev
      ]);
    };
    
    const loadCart = () => {
      const existing = localStorage.getItem('cart');
      if (existing) {
        try {
          setCartItems(JSON.parse(existing));
        } catch (parseErr) {
          console.warn('Failed to parse cart:', parseErr.message);
          setCartItems([]);
        }
      } else {
        setCartItems([]);
      }
    };
    loadCart();

    const handleProfilePicUpdated = () => {
      const customPic = localStorage.getItem('patientProfilePic');
      if (customPic) {
        setProfilePic(customPic);
      } else {
        const saved = localStorage.getItem('patientProfile');
        let name = "John Doe";
        if (saved) {
          try {
            name = JSON.parse(saved).name || "John Doe";
          } catch (parseErr) {
            console.warn('Failed to parse profile:', parseErr.message);
          }
        } else {
          const loggedInUserStr = localStorage.getItem('user');
          if (loggedInUserStr) {
            try {
              const loggedInUser = JSON.parse(loggedInUserStr);
              if (loggedInUser.role === 'patient') name = loggedInUser.full_name || loggedInUser.name || "Patient";
            } catch (parseErr) {
              console.warn('Failed to parse user:', parseErr.message);
            }
          }
        }
        setProfilePic(`https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&size=100&background=c7d2fe&color=3730a3`);
      }
    };

    const handleProfileUpdated = () => {
      const saved = localStorage.getItem('patientProfile');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setProfile(parsed);
          
          // Sync default avatar if no custom profile picture is uploaded
          if (!localStorage.getItem('patientProfilePic')) {
            setProfilePic(`https://ui-avatars.com/api/?name=${encodeURIComponent(parsed.name || "John Doe")}&size=100&background=c7d2fe&color=3730a3`);
          }
        } catch (parseErr) {
          console.warn('Failed to parse profile in handler:', parseErr.message);
        }
      }
    };

    window.addEventListener('appointmentsUpdated', handleAppointmentsUpdated);
    window.addEventListener('cartUpdated', loadCart);
    window.addEventListener('profilePicUpdated', handleProfilePicUpdated);
    window.addEventListener('profileUpdated', handleProfileUpdated);
    return () => {
      window.removeEventListener('appointmentsUpdated', handleAppointmentsUpdated);
      window.removeEventListener('cartUpdated', loadCart);
      window.removeEventListener('profilePicUpdated', handleProfilePicUpdated);
      window.removeEventListener('profileUpdated', handleProfileUpdated);
    };
  }, []);

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({...n, read: true})));
  };

  // Logout handler — clears both user profile AND JWT token for full session reset
  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.dispatchEvent(new Event('authChange'));
    navigate('/login');
  };

  const navLinks = [
    { path: '/patient', exact: true, label: 'Dashboard', icon: 'dashboard' },
    { path: '/patient/appointments', label: 'Appointments', icon: 'event' },
    { path: '/patient/pharmacy', label: 'Pharmacy', icon: 'prescriptions' },
    { path: '/patient/ai-diagnostics', label: 'AI Diagnostics', icon: 'neurology' },
    { path: '/patient/exercise', label: 'Physical Vitals', icon: 'directions_run' },
    { path: '/patient/settings', label: 'Settings', icon: 'settings' },
  ];

  return (
    <div className="flex min-h-screen bg-background font-body">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-surface-container-lowest border-r border-outline-variant/15 sticky top-0 h-screen overflow-y-auto z-10 shadow-clinical">
        {/* Brand */}
        <Link to="/patient" className="px-5 py-4 flex items-center gap-3 border-b border-slate-100 hover:bg-surface-container-low transition-colors">
          <span className="material-symbols-outlined text-[#2563EB] text-3xl font-bold">health_and_safety</span>
          <div className="flex flex-col">
            <span className="font-headline font-bold text-[#334155] text-sm tracking-wider uppercase leading-none">MedicAssist</span>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Patient Portal</span>
          </div>
        </Link>
        
        {/* Profile Card */}
        <div className="px-4 py-3 border-b border-outline-variant/10">
          <Link to="/patient/settings" className="bg-primary-container/20 p-3 rounded-xl flex items-center gap-3 hover:bg-primary-container/30 transition-all cursor-pointer block select-none">
            <div className="h-10 w-10 rounded-full ring-2 ring-primary/20 overflow-hidden flex-shrink-0">
              <img src={profilePic} alt="Patient Profile" className="w-full h-full object-cover" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-sm text-on-surface truncate">{profile.name}</span>
              <span className="text-[10px] text-primary font-bold">PAT-102938</span>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          <p className="text-[10px] font-bold text-outline/70 uppercase tracking-widest px-3 mb-2">Navigation</p>
          {navLinks.map((link) => {
            const isActive = link.exact 
              ? location.pathname === link.path 
              : location.pathname.startsWith(link.path);
              
            return (
              <Link 
                key={link.path}
                to={link.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 group relative ${
                  isActive 
                  ? 'bg-primary text-white shadow-sm' 
                  : 'text-on-surface/70 hover:bg-surface-container-low hover:text-on-surface'
                }`}
              >
                <span 
                  className={`material-symbols-outlined text-[20px] flex-shrink-0 transition-all ${
                    isActive ? 'text-white' : 'text-outline group-hover:text-primary'
                  }`}
                  style={isActive ? {fontVariationSettings: "'FILL' 1"} : {}}
                >
                  {link.icon}
                </span>
                <span className="truncate">{link.label}</span>
                {isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white/70"></span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="px-3 py-3 border-t border-outline-variant/15 space-y-0.5">
          <Link to="/patient/emergency" className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-health-red hover:bg-health-red-light font-semibold text-sm transition-all duration-200">
            <span className="material-symbols-outlined text-[20px]" style={{fontVariationSettings: "'FILL' 0"}}>emergency</span>
            Emergency Alert
          </Link>
          <Link to="/patient/chatbot" className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-on-surface/70 hover:bg-surface-container-low hover:text-on-surface transition-all duration-200 text-sm">
            <span className="material-symbols-outlined text-[20px] text-outline">support_agent</span>
            <span className="font-medium">Support</span>
          </Link>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-on-surface/70 hover:bg-surface-container-low hover:text-on-surface transition-all duration-200 text-sm"
          >
            <span className="material-symbols-outlined text-[20px] text-outline">logout</span>
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-outline-variant/10 sticky top-0 z-20 flex-shrink-0">
          <div className="flex items-center justify-between px-4 md:px-6 h-14">
            
            {/* Mobile: Menu + Brand */}
            <div className="flex items-center gap-2 md:hidden">
              <button 
                onClick={() => setIsMobileMenuOpen(true)}
                className="text-on-surface p-2 -ml-1 rounded-xl hover:bg-surface-container-low transition-colors"
              >
                <span className="material-symbols-outlined">menu</span>
              </button>
              <Link to="/patient" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                <span className="material-symbols-outlined text-[#2563EB] text-2xl font-bold">health_and_safety</span>
                <span className="font-headline font-bold text-slate-900 text-sm tracking-wider uppercase leading-none">MedicAssist</span>
              </Link>
            </div>

            {/* Desktop: Search Bar */}
            <div className="hidden md:flex relative w-72 flex-shrink-0">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">search</span>
              <input 
                type="text" 
                placeholder="Search here for health records, doctors..." 
                className="w-full bg-surface-container-low border border-outline-variant/20 rounded-full py-2 pl-10 pr-4 text-sm text-on-surface placeholder:text-outline/60 focus:outline-none focus:border-primary/40 focus:ring-2 focus:ring-primary/10 focus:bg-white transition-all duration-200"
              />
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-1 md:gap-2 relative">
              {/* Notifications */}
              <button 
                onClick={() => { setIsNotificationsOpen(!isNotificationsOpen); setIsCartOpen(false); }}
                className="relative text-on-surface p-2 rounded-xl hover:bg-surface-container-low transition-colors"
                title="Notifications"
              >
                <span className="material-symbols-outlined text-[22px]">notifications</span>
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-error rounded-full"></span>
                )}
              </button>
              
              {/* Cart */}
              <button 
                onClick={() => { setIsCartOpen(!isCartOpen); setIsNotificationsOpen(false); }}
                className="relative text-on-surface p-2 rounded-xl hover:bg-surface-container-low transition-colors"
                title="Cart"
              >
                <span className="material-symbols-outlined text-[22px]">shopping_cart</span>
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 h-4 w-4 bg-primary text-[9px] font-bold text-white rounded-full flex items-center justify-center">{cartCount}</span>
                )}
              </button>

              {/* Notifications Dropdown */}
              {isNotificationsOpen && (
                <div className="absolute top-full right-0 mt-3 w-80 bg-white border border-outline-variant/20 shadow-clinical-lg rounded-2xl z-50 overflow-hidden animate-scale-in">
                  <div className="px-4 py-3 border-b border-slate-100 flex justify-between items-center">
                    <div>
                      <h3 className="font-headline font-bold text-sm text-on-surface">Notifications</h3>
                      {unreadCount > 0 && <p className="text-[11px] text-outline">{unreadCount} unread</p>}
                    </div>
                    <button onClick={() => setIsNotificationsOpen(false)} className="text-outline hover:text-on-surface p-1 rounded-lg hover:bg-slate-100 transition-colors">
                      <span className="material-symbols-outlined text-base">close</span>
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="flex flex-col items-center py-8 text-outline">
                        <span className="material-symbols-outlined text-3xl text-outline/40 mb-2">notifications_off</span>
                        <p className="text-xs font-medium">No notifications yet</p>
                      </div>
                    ) : (
                      notifications.map(note => (
                        <div key={note.id} className={`px-4 py-3 border-b border-slate-50 hover:bg-surface-container-low/60 transition-colors cursor-pointer ${note.read ? 'opacity-60' : ''}`}>
                          <div className="flex gap-3">
                            <div className={`h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0 ${note.type === 'event' ? 'bg-primary-container/60 text-primary' : 'bg-health-amber-light text-health-amber'}`}>
                              <span className="material-symbols-outlined text-[18px]" style={{fontVariationSettings: "'FILL' 1"}}>{note.type === 'event' ? 'event' : 'medication'}</span>
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-xs text-on-surface">{note.title}</p>
                              <p className="text-[11px] text-outline mt-0.5 line-clamp-1">{note.message}</p>
                              <p className={`text-[11px] font-bold mt-0.5 ${note.type === 'event' ? 'text-primary' : 'text-health-amber'}`}>{note.time}</p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <div onClick={handleMarkAllRead} className="px-4 py-2.5 border-t border-slate-100 hover:bg-surface-container-low cursor-pointer transition-colors text-center">
                      <span className="text-xs font-bold text-primary">Mark all as read</span>
                    </div>
                  )}
                </div>
              )}

              {/* Cart Dropdown */}
              {isCartOpen && (
                <div className="absolute top-full right-0 mt-3 w-80 bg-white border border-outline-variant/20 shadow-clinical-lg rounded-2xl z-50 overflow-hidden animate-scale-in">
                  <div className="px-4 py-3 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-headline font-bold text-sm text-on-surface">Your Cart</h3>
                    <button onClick={() => setIsCartOpen(false)} className="text-outline hover:text-on-surface p-1 rounded-lg hover:bg-slate-100 transition-colors">
                      <span className="material-symbols-outlined text-base">close</span>
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto px-4 py-3 space-y-3">
                    {cartItems.length === 0 ? (
                      <div className="flex flex-col items-center py-6 text-outline">
                        <span className="material-symbols-outlined text-3xl text-outline/40 mb-2">shopping_cart</span>
                        <p className="text-xs font-medium">Your cart is empty</p>
                      </div>
                    ) : (
                      cartItems.map(item => (
                        <div key={item.id} className="flex gap-3 items-center">
                          <div className="h-10 w-10 bg-primary-container/30 rounded-lg flex items-center justify-center text-primary flex-shrink-0">
                            <span className="material-symbols-outlined text-[18px]">{item.icon || 'medication'}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-xs text-on-surface line-clamp-1">{item.name}</p>
                            <p className="text-[11px] text-outline">Qty: {item.qty}</p>
                          </div>
                          <div className="font-bold text-sm text-on-surface">${(item.price * item.qty).toFixed(2)}</div>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="px-4 py-3 bg-slate-50/60 border-t border-slate-100">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-xs font-bold text-outline uppercase tracking-wide">Total</span>
                      <span className="text-base font-bold text-on-surface">${cartTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex gap-2">
                      <Link to="/patient/cart" onClick={() => setIsCartOpen(false)} className="flex-1 py-2 bg-surface-container-high text-on-surface text-center rounded-xl font-bold text-xs hover:bg-surface-container-highest transition-colors">
                        View Cart
                      </Link>
                      <Link to="/patient/checkout" onClick={() => setIsCartOpen(false)} className="flex-1 py-2 bg-primary text-white text-center rounded-xl font-bold text-xs hover:bg-blue-700 transition-colors">
                        Checkout
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Page Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-background">
          <Routes>
            <Route path="" element={<PatientOverview />} />
            <Route path="appointments" element={<PatientAppointments />} />
            <Route path="pharmacy" element={<PatientPharmacy />} />
            <Route path="exercise" element={<PatientExercise />} />
            <Route path="exercise/counter" element={<PatientExerciseCounter />} />
            <Route path="ai-diagnostics" element={<PatientAICenter />} />
            <Route path="settings" element={<PatientProfile />} />
            <Route path="chatbot" element={<PatientChatbot />} />
            <Route path="emergency" element={<PatientEmergency />} />
            <Route path="cart" element={<PatientCart />} />
            <Route path="checkout" element={<PatientCheckout />} />
            <Route path="book-appointment" element={<PatientBookAppointment />} />
          </Routes>
        </div>
      </main>

      {/* Mobile Drawer Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div 
            className="absolute inset-0 bg-black/40 backdrop-blur-sm" 
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-full bg-white h-full flex flex-col shadow-clinical-xl animate-slide-in">
            {/* Header */}
            <div className="px-4 py-3.5 flex items-center justify-between border-b border-slate-100">
              <Link to="/patient" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[#2563EB] text-2xl font-bold">health_and_safety</span>
                <div className="flex flex-col">
                  <span className="font-headline font-bold text-[#334155] text-xs tracking-wider uppercase leading-none">MedicAssist</span>
                  <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Patient Portal</span>
                </div>
              </Link>
              <button onClick={() => setIsMobileMenuOpen(false)} className="text-outline p-1.5 rounded-lg hover:bg-slate-100 transition-colors">
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>

            {/* Nav Links */}
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
              <p className="text-[10px] font-bold text-outline/70 uppercase tracking-widest px-3 mb-2">Navigation</p>
              {navLinks.map((link) => {
                const isActive = link.exact 
                  ? location.pathname === link.path 
                  : location.pathname.startsWith(link.path);
                return (
                  <Link 
                    key={link.path}
                    to={link.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 ${
                      isActive 
                      ? 'bg-primary text-white shadow-sm' 
                      : 'text-on-surface/70 hover:bg-surface-container-low hover:text-on-surface'
                    }`}
                  >
                    <span 
                      className={`material-symbols-outlined text-[20px] ${
                        isActive ? 'text-white' : 'text-outline'
                      }`}
                      style={isActive ? {fontVariationSettings: "'FILL' 1"} : {}}
                    >
                      {link.icon}
                    </span>
                    <span className="truncate">{link.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Bottom */}
            <div className="px-3 py-3 border-t border-outline-variant/10 space-y-0.5">
              <Link to="/patient/emergency" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-health-red hover:bg-health-red-light font-semibold text-sm transition-colors">
                <span className="material-symbols-outlined text-[20px]">emergency</span>
                Emergency Alert
              </Link>
              <button onClick={() => { setIsMobileMenuOpen(false); handleLogout(); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-on-surface/70 hover:bg-surface-container-low transition-colors text-sm">
                <span className="material-symbols-outlined text-[20px] text-outline">logout</span>
                <span className="font-medium">Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


