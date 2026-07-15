// About page
import { Link } from 'react-router-dom';

export default function About() {
  return (
    <div className="bg-background pt-6 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb / Top Header */}
        <div className="text-center space-y-2 mb-12">
          <span className="text-primary font-bold text-xs uppercase tracking-wider font-headline">
            Behind the Clinical Intelligence
          </span>
          <h1 className="font-headline font-extrabold text-4xl text-on-surface">
            Empowering Practitioners, Protecting Patients
          </h1>
          <p className="font-body text-slate-500 max-w-3xl mx-auto text-base leading-relaxed">
            MedicAssist is designed to bridge the gap between computational clinical science and dynamic hospital environments, maximizing resource allocation.
          </p>
        </div>

        {/* Vision & Mission Split */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20">
          <div>
            <img
              alt="Medical professionals"
              className="rounded-xl shadow-xl w-full object-cover h-[350px]"
              src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=600&auto=format&fit=crop"
            />
          </div>
          <div className="space-y-6">
            <h2 className="font-headline font-bold text-2xl text-on-surface">
              Our Vision: Zero-Burnout Medical Triage
            </h2>
            <p className="font-body text-slate-500 leading-relaxed">
              Hospital software is historically known for creating friction. At MedicAssist, our mission is to deliver seamless layouts that clinicians actually look forward to using. By automating prediction registers, prescriptions, and pharmacy listings, we return valuable hours back to physical patient diagnostics.
            </p>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-secondary mt-1">check_circle</span>
                <div>
                  <h4 className="font-bold text-sm text-on-surface">98% Burnout Reduction Indicators</h4>
                  <p className="text-slate-500 text-xs">Heuristics simplify medical charting and database lookups.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-secondary mt-1">check_circle</span>
                <div>
                  <h4 className="font-bold text-sm text-on-surface">HIPAA & SOC2 Compliance</h4>
                  <p className="text-slate-500 text-xs">Strict access roles with JWT tokens and encrypted database tables.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Board Credentials / Hospital Details */}
        <section className="bg-white p-8 rounded-xl border border-outline-variant mb-20 shadow-sm">
          <h3 className="font-headline font-bold text-xl text-on-surface mb-6 text-center">
            Certified Clinical Standards
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="space-y-2">
              <span className="material-symbols-outlined text-primary text-4xl">local_police</span>
              <h4 className="font-bold text-sm text-on-surface">Federal Drug Council Specs</h4>
              <p className="text-xs text-slate-500">
                Drug interaction registers align strictly with the standardized clinical pharmacopeia files.
              </p>
            </div>
            <div className="space-y-2">
              <span className="material-symbols-outlined text-primary text-4xl">admin_panel_settings</span>
              <h4 className="font-bold text-sm text-on-surface">Protected Health Data</h4>
              <p className="text-xs text-slate-500">
                Encrypted logs store AI-assisted dermatology reports, ocular reviews, and chest classifications.
              </p>
            </div>
            <div className="space-y-2">
              <span className="material-symbols-outlined text-primary text-4xl">emergency</span>
              <h4 className="font-bold text-sm text-on-surface">Emergency Response</h4>
              <p className="text-xs text-slate-500">
                High-priority queuing flags potential cardiac angina alerts directly to the practitioner roster.
              </p>
            </div>
          </div>
        </section>

        {/* Join CTA */}
        <div className="text-center space-y-4">
          <h3 className="font-headline font-bold text-xl text-on-surface">
            Are you ready to optimize your clinic?
          </h3>
          <Link
            to="/login?signup=true"
            className="inline-block bg-primary hover:bg-blue-700 text-white font-bold px-8 py-3 rounded-lg shadow-md transition-colors"
          >
            Create Your Account
          </Link>
        </div>

      </div>
    </div>
  );
}
