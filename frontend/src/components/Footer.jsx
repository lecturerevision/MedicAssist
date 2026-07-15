// Footer component
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-outline-variant text-on-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo Section */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
              <span className="material-symbols-outlined text-[#2563EB] text-3xl font-bold">health_and_safety</span>
              <div className="flex flex-col">
                <span className="font-headline font-bold text-[#1E293B] text-sm tracking-wider uppercase leading-none">MedicAssist</span>
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Healthcare Portal</span>
              </div>
            </Link>
            <p className="text-sm text-slate-500 max-w-[20rem]">
              State-of-the-art corporate clinical intelligence system, offering decision-support algorithms and patient tracking pipelines.
            </p>
            <div className="flex items-center space-x-2 text-xs text-primary font-semibold">
              <span className="material-symbols-outlined text-sm">verified_user</span>
              <span>HIPAA Compliant Data Protocol</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-headline font-bold text-sm text-on-surface uppercase tracking-wider mb-4">
              Clinical Platform
            </h3>
            <ul className="space-y-2 text-sm text-slate-500">
              <li>
                <Link to="/ai-center" className="hover:text-primary transition-colors">
                  AI Diagnostic Center
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="hover:text-primary transition-colors">
                  Pricing Plans
                </Link>
              </li>
              <li>
                <Link to="/ai-pharmacy" className="hover:text-primary transition-colors">
                  Pharmacy
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-primary transition-colors">
                  Corporate History
                </Link>
              </li>
            </ul>
          </div>

          {/* Support Departments */}
          <div>
            <h3 className="font-headline font-bold text-sm text-on-surface uppercase tracking-wider mb-4">
              Departments
            </h3>
            <ul className="space-y-2 text-sm text-slate-500">
              <li>
                <span className="hover:text-primary cursor-pointer transition-colors">Cardiology Labs</span>
              </li>
              <li>
                <span className="hover:text-primary cursor-pointer transition-colors">Radiology & X-Ray</span>
              </li>
              <li>
                <span className="hover:text-primary cursor-pointer transition-colors">Dermatology Clinic</span>
              </li>
              <li>
                <span className="hover:text-primary cursor-pointer transition-colors">Retinal Ophthalmology</span>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="font-headline font-bold text-sm text-on-surface uppercase tracking-wider mb-4">
              Clinical Support
            </h3>
            <p className="text-sm text-slate-500 mb-2">
              MedicAssist Clinical Center, NYC
            </p>
            <p className="text-sm text-slate-500 mb-2 font-medium">
              Phone: +1 (555) 019-9000
            </p>
            <p className="text-sm text-slate-500 font-medium">
              Email: support@medicassist.com
            </p>
          </div>
        </div>

        {/* Bottom Banner */}
        <div className="border-t border-outline-variant mt-12 pt-8 flex flex-col lg:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} MedicAssist Inc. All rights reserved.</p>
          <div className="flex items-center text-slate-500 font-medium">
            Built with <span className="material-symbols-outlined text-red-500 text-[14px] mx-1">favorite</span> by <a href="https://talhakhaliddhariwal.me" target="_blank" rel="noopener noreferrer" className="ml-1 text-primary hover:underline font-bold">Talha Khalid Dhariwal</a>
          </div>
          <div className="flex flex-wrap justify-center space-x-4 lg:space-x-6">
            <Link to="/privacy" className="hover:underline hover:text-primary cursor-pointer">Privacy Policy</Link>
            <Link to="/terms" className="hover:underline hover:text-primary cursor-pointer">Terms of Service</Link>
            <Link to="/clinical-guide" className="hover:underline hover:text-primary cursor-pointer">Clinical Consent Guidelines</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
