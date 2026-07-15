import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

export default function Navbar({ user }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    localStorage.clear();
    window.dispatchEvent(new Event('authChange'));
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-white border-b border-outline-variant sticky top-0 z-50 clinical-shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo Brand */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[#2563EB] text-3xl font-bold">health_and_safety</span>
              <div className="flex flex-col">
                <span className="font-headline font-bold text-[#1E293B] text-sm tracking-wider uppercase leading-none">MedicAssist</span>
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Healthcare Portal</span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Link Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              to="/"
              className={`font-semibold text-sm transition-colors ${
                isActive('/') ? 'text-primary' : 'text-on-surface hover:text-primary'
              }`}
            >
              Home
            </Link>
            <Link
              to="/about"
              className={`font-semibold text-sm transition-colors ${
                isActive('/about') ? 'text-primary' : 'text-on-surface hover:text-primary'
              }`}
            >
              About
            </Link>
            <Link
              to="/features"
              className={`font-semibold text-sm transition-colors ${
                isActive('/features') ? 'text-primary' : 'text-on-surface hover:text-primary'
              }`}
            >
              AI Features
            </Link>
            <Link
              to="/ai-center"
              className={`font-semibold text-sm transition-colors ${
                isActive('/ai-center') ? 'text-primary' : 'text-on-surface hover:text-primary'
              }`}
            >
              AI Medical Center
            </Link>
            <Link
              to="/ai-pharmacy"
              className={`font-semibold text-sm transition-colors ${
                isActive('/ai-pharmacy') ? 'text-primary' : 'text-on-surface hover:text-primary'
              }`}
            >
              Pharmacy
            </Link>
            <Link
              to="/pricing"
              className={`font-semibold text-sm transition-colors ${
                isActive('/pricing') ? 'text-primary' : 'text-on-surface hover:text-primary'
              }`}
            >
              Pricing
            </Link>
            <Link
              to="/contact"
              className={`font-semibold text-sm transition-colors ${
                isActive('/contact') ? 'text-primary' : 'text-on-surface hover:text-primary'
              }`}
            >
              Contact
            </Link>
          </div>

          {/* Actions / User profile login */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                <span className="text-sm text-on-surface font-medium">
                  Welcome, <strong className="text-primary font-bold">{user.full_name}</strong>
                </span>
                <Link
                  to={
                    user.role === 'admin'
                      ? '/admin'
                      : user.role === 'doctor'
                      ? '/doctor'
                      : '/patient'
                  }
                  className="bg-primary hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm"
                >
                  Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="border border-outline-variant hover:border-error hover:text-error text-on-surface px-3 py-2 rounded-lg text-sm font-semibold transition-all"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="text-on-surface hover:text-primary px-3 py-2 text-sm font-semibold transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/login?signup=true"
                  className="bg-primary hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-on-surface hover:text-primary focus:outline-none"
            >
              <span className="material-symbols-outlined text-3xl">
                {isOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isOpen && (
        <div className="md:hidden border-t border-outline-variant bg-white px-4 pt-2 pb-4 space-y-2">
          <Link
            to="/"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-semibold text-on-surface hover:bg-slate-50 hover:text-primary"
          >
            Home
          </Link>
          <Link
            to="/about"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-semibold text-on-surface hover:bg-slate-50 hover:text-primary"
          >
            About
          </Link>
          <Link
            to="/features"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-semibold text-on-surface hover:bg-slate-50 hover:text-primary"
          >
            AI Features
          </Link>
          <Link
            to="/ai-center"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-semibold text-on-surface hover:bg-slate-50 hover:text-primary"
          >
            AI Medical Center
          </Link>
          <Link
            to="/ai-pharmacy"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-semibold text-on-surface hover:bg-slate-50 hover:text-primary"
          >
            Pharmacy
          </Link>
          <Link
            to="/pricing"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-semibold text-on-surface hover:bg-slate-50 hover:text-primary"
          >
            Pricing
          </Link>
          <Link
            to="/contact"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-semibold text-on-surface hover:bg-slate-50 hover:text-primary"
          >
            Contact
          </Link>
          <div className="border-t border-outline-variant pt-2 mt-2">
            {user ? (
              <div className="space-y-2">
                <div className="px-3 py-1 text-sm font-semibold text-on-surface">
                  Signed in as: <span className="text-primary">{user.full_name}</span>
                </div>
                <Link
                  to={
                    user.role === 'admin'
                      ? '/admin'
                      : user.role === 'doctor'
                      ? '/doctor'
                      : '/patient'
                  }
                  onClick={() => setIsOpen(false)}
                  className="block text-center bg-primary text-white px-4 py-2 rounded-lg text-base font-semibold"
                >
                  Dashboard
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setIsOpen(false);
                  }}
                  className="block w-full text-center border border-error text-error px-4 py-2 rounded-lg text-base font-semibold"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="text-center border border-outline-variant text-on-surface px-4 py-2 rounded-lg text-base font-semibold"
                >
                  Sign In
                </Link>
                <Link
                  to="/login?signup=true"
                  onClick={() => setIsOpen(false)}
                  className="text-center bg-primary text-white px-4 py-2 rounded-lg text-base font-semibold"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
