// Pricing page
import { Link } from 'react-router-dom';

export default function Pricing() {
  const tiers = [
    {
      name: "Patient Access",
      price: "0",
      period: "forever",
      desc: "For individuals looking to check symptoms, manage historical logs, and request prescriptions online.",
      features: [
        "Full access to Patient Dashboard",
        "8 AI Diagnostics Scans (10 runs/mo)",
        "Medicine Ordering & Pharmacy Portal",
        "Consultation Scheduling with Doctors",
        "Secure health log vaults"
      ],
      cta: "Create Free Account",
      link: "/login?signup=true",
      highlight: false
    },
    {
      name: "Practitioner Roster",
      price: "99",
      period: "month",
      desc: "Designed for small to mid-sized private practices seeking optimized patient tracking and prescription writing.",
      features: [
        "All Patient features included",
        "Full Doctor Dashboard layout",
        "Unlimited patients intake register",
        "Prescription writer with FDA guidelines",
        "Integrated AI report analyzers",
        "Custom hours schedule manager"
      ],
      cta: "Register Practice",
      link: "/login?signup=true&role=doctor",
      highlight: true
    },
    {
      name: "Enterprise HMS",
      price: "499",
      period: "month",
      desc: "High-throughput medical facilities requiring automated database registers, advanced analytics, and custom integrations.",
      features: [
        "All Practitioner features included",
        "Full Admin Dashboard workspace",
        "Unlimited practitioner verification licenses",
        "Dedicated Supabase DB tables setup",
        "Custom developer open API keys",
        "24/7 dedicated clinical helpdesk"
      ],
      cta: "Contact Enterprise Admin",
      link: "/contact",
      highlight: false
    }
  ];

  return (
    <div className="bg-background pt-6 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col items-center text-center space-y-2 mb-12">
          <span className="text-primary font-bold text-xs uppercase tracking-wider font-headline bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100">
            Transparent Clinical Tiers
          </span>
          <h1 className="font-headline font-extrabold text-3xl lg:text-4xl text-on-surface tracking-tight">
            Flexible Plans for Patients & Providers
          </h1>
          <p className="font-body text-slate-500 text-base max-w-3xl mx-auto leading-relaxed">
            Whether you are a patient logging your wellness stats or an administrator verifying a medical staff roster.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start mb-16">
          {tiers.map((t, idx) => (
            <div
              key={idx}
              className={`bg-white rounded-xl border p-8 flex flex-col justify-between shadow-sm relative ${
                t.highlight
                  ? 'border-primary ring-2 ring-primary ring-opacity-20 lg:-translate-y-2'
                  : 'border-outline-variant'
              }`}
            >
              {t.highlight && (
                <span className="absolute top-0 right-1/2 translate-x-1/2 -translate-y-1/2 bg-primary text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  Recommended for Clinics
                </span>
              )}
              
              <div className="space-y-6">
                <div>
                  <h3 className="font-headline font-bold text-xl text-on-surface">{t.name}</h3>
                  <p className="text-slate-500 text-xs mt-2 leading-relaxed min-h-[48px]">{t.desc}</p>
                </div>

                <div className="flex items-baseline">
                  <span className="text-4xl font-headline font-extrabold text-on-surface">${t.price}</span>
                  <span className="text-slate-400 text-sm font-semibold ml-2">/ {t.period}</span>
                </div>

                <ul className="space-y-3 text-sm text-slate-600 border-t border-slate-100 pt-6">
                  {t.features.map((f, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-secondary text-lg">check</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                <Link
                  to={t.link}
                  className={`w-full block text-center py-3 rounded-lg font-bold transition-all shadow-sm ${
                    t.highlight
                      ? 'bg-primary hover:bg-blue-700 text-white'
                      : 'bg-white border border-outline-variant hover:bg-slate-50 text-on-surface'
                  }`}
                >
                  {t.cta}
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Security / HIPAA Trust Badges */}
        <div className="bg-white border border-outline-variant rounded-xl p-6 text-center shadow-sm mx-auto" style={{ width: '100%', maxWidth: '672px', display: 'block' }}>
          <div className="text-slate-400" style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginBottom: '16px' }}>
            <span className="material-symbols-outlined text-3xl">verified_user</span>
            <span className="material-symbols-outlined text-3xl">security</span>
            <span className="material-symbols-outlined text-3xl">credit_card</span>
          </div>
          <h4 className="font-headline font-bold text-sm text-on-surface">HIPAA Compliant & Fully Encrypted</h4>
          <p className="font-body text-xs text-slate-500 mx-auto" style={{ width: '100%', maxWidth: '448px', display: 'block', marginTop: '12px' }}>
            All card transactions are processed securely. Patient records and medical history registers are protected under HIPAA data security rules.
          </p>
        </div>

      </div>
    </div>
  );
}
