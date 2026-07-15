import { Link } from 'react-router-dom';

const models = [
  {
    id: 1,
    icon: "symptoms",
    title: "Disease Prediction",
    desc: "Scans patient-submitted symptoms (e.g. fever, fatigue) and runs general medical symptom maps to determine primary conditions with probability values.",
    input: "Text List of symptoms",
    confidence: "Confidence Score % + matched arrays"
  },
  {
    id: 2,
    icon: "medication",
    title: "Medicine Recommendation",
    desc: "Calculates appropriate clinical prescriptions depending on disease codes, filtered strictly by age brackets and emergency allergy logs.",
    input: "Condition Name + Allergy profile",
    confidence: "Medicine lists, dosages, contraindications"
  },
  {
    id: 3,
    icon: "cardiology",
    title: "Heart Disease Analytics",
    desc: "Takes vital metrics (resting blood pressure, ECG intervals, exertion angina) to calculate cardiac risk percentages.",
    input: "Clinical vital statistics metrics",
    confidence: "Risk index probability"
  },
  {
    id: 4,
    icon: "skull",
    title: "Chest Cancer Detection",
    desc: "Allows clinic radiographers to upload chest X-ray images, scanning visual metrics to flag adenocarcinoma or large cell carcinomas.",
    input: "DICOM / JPEG Chest X-ray images",
    confidence: "Adenocarcinoma detection index %"
  },
  {
    id: 5,
    icon: "dermatology",
    title: "Skin Disease Screening",
    desc: "Utilizes skin lesion images to check pigmentation symmetry, borders, and color profiles, simulating dermoscopy workflows.",
    input: "Close-up lesion pictures",
    confidence: "Melanoma & Nevi risk category"
  },
  {
    id: 6,
    icon: "visibility",
    title: "Eye Fundus Screening",
    desc: "Evaluates retinal fundus scans to check optical density and output diabetic retinopathy indicators.",
    input: "Retinal optical photographs",
    confidence: "Severity level classification"
  },
  {
    id: 7,
    icon: "description",
    title: "Medical Report Analyzer",
    desc: "Processes OCR data on uploaded PDF clinic panels (like cholesterol metrics, HbA1c ratios) to summarize critical abnormal markers.",
    input: "Lab PDF panels / images",
    confidence: "Metabolic panel anomaly registers"
  },
  {
    id: 8,
    icon: "forum",
    title: "Clinical AI Chatbot",
    desc: "An always-on medical chatbot widget, offering symptoms guidance and advice on general healthcare queries.",
    input: "Clinical patient health queries",
    confidence: "Diagnostic recommendations"
  }
];

export default function Home() {
  return (
    <div className="relative overflow-hidden bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-4 pb-20 lg:pt-8 lg:pb-32 bg-white border-b border-outline-variant">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col items-center text-center space-y-4">
          
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 text-primary border border-blue-100">
            <span className="material-symbols-outlined text-2xl" style={{fontSize: '24px'}}>verified</span>
            <span className="font-semibold text-xs tracking-wider uppercase font-headline">
              TRUSTED BY 500+ CLINICS NATIONWIDE
            </span>
          </div>
          
          <h1 className="font-headline font-extrabold text-4xl sm:text-5xl lg:text-6xl text-on-surface leading-tight tracking-tight">
            Revolutionizing Care with <br className="hidden sm:block" />
            <span className="text-primary">Clinical Precision</span>
          </h1>
          
          <p className="font-body text-slate-500 text-base sm:text-lg max-w-3xl mx-auto leading-relaxed">
            The AI-powered hospital management platform designed to reduce clinician burnout, optimize patient triage, and prioritize outcome indicators.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center gap-4 justify-center w-full pt-4">
            <Link
              to="/login?signup=true"
              className="w-full sm:w-auto bg-primary hover:bg-blue-700 text-white text-center px-8 py-4 rounded-lg font-bold shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
            >
              Get Started
              <span className="material-symbols-outlined" style={{fontSize: '20px'}}>arrow_forward</span>
            </Link>
            <Link
              to="/features"
              className="w-full sm:w-auto border border-primary text-primary text-center px-8 py-4 rounded-lg font-bold hover:bg-blue-50 transition-all flex items-center justify-center"
            >
              Explore AI Modules
            </Link>
          </div>
        </div>
      </section>

      {/* Trust Markers Statistics */}
      <section className="bg-slate-50 py-12 border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <p className="font-headline font-extrabold text-3xl text-primary mb-1">15,000+</p>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Patients Managed</p>
            </div>
            <div className="text-center">
              <p className="font-headline font-extrabold text-3xl text-primary mb-1">500+</p>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Verified Doctors</p>
            </div>
            <div className="text-center">
              <p className="font-headline font-extrabold text-3xl text-primary mb-1">120+</p>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Hospitals Active</p>
            </div>
            <div className="text-center">
              <p className="font-headline font-extrabold text-3xl text-primary mb-1">98.5%</p>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Accuracy Level</p>
            </div>
          </div>
        </div>
      </section>

      {/* Bento Grid Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="text-center mb-16 space-y-4">
            <h2 className="font-headline font-extrabold text-3xl text-on-surface">
              Next-Gen Medical Decision Infrastructure
            </h2>
            <p className="font-body text-slate-500 max-w-[42rem] mx-auto">
              We combine deep predictive heuristics with human-centric interfaces to empower clinic coordinators and practitioners alike.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Bento 1: AI Diagnostics */}
            <div className="md:col-span-2 bg-slate-50 rounded-xl p-8 flex flex-col justify-between relative group border border-slate-100 hover:border-blue-100 transition-all">
              <div className="space-y-4">
                <span className="material-symbols-outlined text-primary text-4xl">psychology</span>
                <h3 className="font-headline font-bold text-xl text-on-surface">AI Triage Center</h3>
                <p className="font-body text-slate-500 max-w-[32rem] text-sm">
                  Leverage 8 high-performance automated diagnostic modules covering dermatology scans, retinopathy analytics, chest imaging diagnostics, and symptom mapping pipelines.
                </p>
              </div>
              <div className="mt-8">
                <Link to="/features" className="text-primary font-bold text-sm inline-flex items-center gap-1 hover:underline">
                  View Modules
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </Link>
              </div>
            </div>

            {/* Bento 2: Secure Records */}
            <div className="bg-slate-900 text-white rounded-xl p-8 flex flex-col justify-between group shadow-lg">
              <div className="space-y-4">
                <span className="material-symbols-outlined text-secondary text-4xl">encrypted</span>
                <h3 className="font-headline font-bold text-xl">HIPAA Protected</h3>
                <p className="font-body text-slate-300 text-sm">
                  Security protocols with end-to-end data encryption and Supabase-powered auditing trails.
                </p>
              </div>
              <div className="mt-8 text-xs text-secondary font-semibold uppercase tracking-wider">
                Full Compliancy Active
              </div>
            </div>

            {/* Bento 3: Integrated Pharmacy */}
            <div className="bg-slate-50 rounded-xl p-8 flex flex-col justify-between border border-slate-100 group hover:border-emerald-100 transition-all">
              <div className="space-y-4">
                <span className="material-symbols-outlined text-secondary text-4xl">vaccines</span>
                <h3 className="font-headline font-bold text-xl text-on-surface">Unified Pharmacy</h3>
                <p className="font-body text-slate-500 text-sm">
                  Browse internal medicine catalogues, check stock volumes in real-time, submit drug requests, and track shipping address logs natively.
                </p>
              </div>
              <div className="mt-8 text-sm text-secondary font-bold inline-flex items-center gap-1">
                Pharmacy Portal Active
              </div>
            </div>

            {/* Bento 4: User dashboards */}
            <div className="md:col-span-2 bg-slate-50 rounded-xl p-8 flex flex-col justify-between border border-slate-100 group hover:border-blue-100 transition-all">
              <div className="space-y-4">
                <span className="material-symbols-outlined text-primary text-4xl">supervised_user_circle</span>
                <h3 className="font-headline font-bold text-xl text-on-surface">Role-Specific Portals</h3>
                <p className="font-body text-slate-500 text-sm">
                  Tailored dashboards for System Admins, Practitioners, and Patients. Doctors verify queues and prescribe medicines instantly, while patients track prediction logs and book consultations.
                </p>
              </div>
              <div className="mt-8">
                <Link to="/login" className="text-primary font-bold text-sm inline-flex items-center gap-1 hover:underline">
                  Access Portal
                  <span className="material-symbols-outlined text-sm">login</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8 Advanced AI Diagnostic Architectures Section (Imported from Features) */}
      <section className="bg-slate-50 py-20 border-t border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          {/* Header */}
          <div className="text-center space-y-2 mb-12">
            <span className="text-primary font-bold text-xs uppercase tracking-wider font-headline">
              Clinical Decision-Support Suite
            </span>
            <h2 className="font-headline font-extrabold text-3xl text-on-surface">
              8 Advanced AI Diagnostic Architectures
            </h2>
            <p className="font-body text-slate-500 max-w-[42rem] mx-auto">
              Our microservices analyze raw diagnostic inputs and vital profiles, returning structured decision registers for practitioners.
            </p>
          </div>

          {/* AI Models Roster */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
            {models.map((m) => (
              <div
                key={m.id}
                className="bg-white p-6 rounded-xl border border-outline-variant shadow-sm hover:border-blue-100 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-50 text-primary rounded-lg flex items-center justify-center flex-shrink-0">
                      <span className="material-symbols-outlined text-2xl">{m.icon}</span>
                    </div>
                    <h3 className="font-headline font-bold text-base text-on-surface leading-snug">{m.title}</h3>
                  </div>
                  <p className="font-body text-slate-500 text-xs leading-relaxed">{m.desc}</p>
                </div>

                {/* Specs footer inside card */}
                <div className="border-t border-slate-100 mt-6 pt-4 space-y-1.5 text-[10px]">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400 font-semibold uppercase flex-shrink-0">Expected Inputs:</span>
                    <span className="text-on-surface font-semibold truncate text-right">{m.input}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400 font-semibold uppercase flex-shrink-0">Primary Output:</span>
                    <span className="text-primary font-bold truncate text-right">{m.confidence}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Role Access / System Workflow Summary */}
          <div className="bg-slate-900 text-white rounded-xl p-8 lg:p-12 shadow-lg">
            <div className="max-w-[48rem] space-y-6">
              <h3 className="font-headline font-bold text-2xl text-white">
                Role-Specific Workspace Integrations
              </h3>
              <p className="font-body text-slate-300 text-sm leading-relaxed">
                Every single AI tool is contextually embedded within the Patient and Doctor workspaces. Patients run individual diagnostic checkups, review their logged logs over time, and browse medicine inventories. Doctors view triage outcomes during scheduled visits and immediately add prescribed compounds to the clinic repository.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
                <div className="border-l-2 border-primary pl-4 space-y-1">
                  <h4 className="font-bold text-sm">Admins</h4>
                  <p className="text-xs text-slate-400">Track registration counts, verifications, and pipeline metrics.</p>
                </div>
                <div className="border-l-2 border-secondary pl-4 space-y-1">
                  <h4 className="font-bold text-sm">Doctors</h4>
                  <p className="text-xs text-slate-400">Scan triage evaluations and update pharmaceutical logs.</p>
                </div>
                <div className="border-l-2 border-blue-400 pl-4 space-y-1">
                  <h4 className="font-bold text-sm">Patients</h4>
                  <p className="text-xs text-slate-400">Access the 8 diagnostic scanners and order required pills.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action Callouts */}
      <section className="bg-slate-50 py-20 border-t border-outline-variant">
        <div className="max-w-[56rem] mx-auto px-4 text-center space-y-6">
          <h2 className="font-headline font-extrabold text-3xl text-on-surface">
            Experience the Future of Clinical Operations
          </h2>
          <p className="font-body text-slate-500 max-w-[36rem] mx-auto">
            Reduce administrative strain, automate triage analysis logs, and integrate clinical registers with our easy platform setup.
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-4 justify-center pt-4">
            <Link
              to="/login?signup=true"
              className="w-full sm:w-auto bg-primary hover:bg-blue-700 text-white px-8 py-4 rounded-lg font-bold shadow-lg transition-all"
            >
              Sign Up Now
            </Link>
            <Link
              to="/contact"
              className="w-full sm:w-auto bg-white border border-outline-variant hover:bg-slate-100 text-on-surface px-8 py-4 rounded-lg font-bold transition-all"
            >
              Contact Hospital Admin
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

