// Features page
import { Link } from 'react-router-dom';

export default function Features() {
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
      desc: "Takes vital metrics (resting blood pressure, serum cholesterol, ECG intervals, exertion angina) to calculate cardiac risk percentages.",
      input: "Clinical vital statistics metrics",
      confidence: "Risk index probability + clinical advice list"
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
      confidence: "Melanoma & Nevi risk category + warnings"
    },
    {
      id: 6,
      icon: "visibility",
      title: "Eye Fundus Screening",
      desc: "Evaluates high-resolution retinal fundus scans to check green/blue optical density and output diabetic retinopathy indicators.",
      input: "Retinal optical photographs",
      confidence: "Retinopathy severity level classification"
    },
    {
      id: 7,
      icon: "description",
      title: "Medical Report Analyzer",
      desc: "Processes OCR data on uploaded PDF clinic panels (like cholesterol metrics, HbA1c ratios) to summarize critical abnormal markers.",
      input: "Lab test PDF panels / images",
      confidence: "Metabolic panel anomaly registers"
    },
    {
      id: 8,
      icon: "forum",
      title: "Clinical AI Chatbot",
      desc: "An always-on medical chatbot widget, utilizing contextual health datasets to offer symptoms guidance and advice on general issues.",
      input: "Clinical patient health queries",
      confidence: "Dynamic diagnostic recommendations"
    }
  ];

  return (
    <div className="bg-background pt-6 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4">

        {/* Header */}
        <div className="text-center space-y-2 mb-12">
          <span className="text-primary font-bold text-xs uppercase tracking-wider font-headline">
            Clinical Decision-Support Suite
          </span>
          <h1 className="font-headline font-extrabold text-3xl lg:text-4xl text-on-surface">
            8 Advanced AI Diagnostic Architectures
          </h1>
          <p className="font-body text-slate-500 max-w-3xl mx-auto leading-relaxed">
            Our microservices analyze raw diagnostic inputs and vital profiles, returning structured decision registers for practitioners.
          </p>
        </div>

        {/* AI Models Roster */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20">
          {models.map((m) => (
            <div
              key={m.id}
              className="bg-white p-6 rounded-xl border border-outline-variant shadow-sm hover:border-blue-100 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-50 text-primary rounded-lg flex items-center justify-center">
                    <span className="material-symbols-outlined text-2xl">{m.icon}</span>
                  </div>
                  <h3 className="font-headline font-bold text-lg text-on-surface">{m.title}</h3>
                </div>
                <p className="font-body text-slate-500 text-sm leading-relaxed">{m.desc}</p>
              </div>

              {/* Specs footer inside card */}
              <div className="border-t border-slate-100 mt-6 pt-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400 font-semibold uppercase">Expected Inputs:</span>
                  <span className="text-on-surface font-semibold">{m.input}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-semibold uppercase">Primary Output:</span>
                  <span className="text-primary font-bold">{m.confidence}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Role Access / System Workflow Summary */}
        <section className="bg-slate-900 text-white rounded-xl p-8 lg:p-12 mb-16 shadow-lg">
          <div className="max-w-3xl space-y-6">
            <h2 className="font-headline font-bold text-2xl text-white">
              Role-Specific Workspace Integrations
            </h2>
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
        </section>

        {/* CTA */}
        <div className="text-center">
          <Link
            to="/login?signup=true"
            className="bg-primary hover:bg-blue-700 text-white font-bold px-8 py-3 rounded-lg shadow-md transition-colors"
          >
            Access Models Now
          </Link>
        </div>

      </div>
    </div>
  );
}
