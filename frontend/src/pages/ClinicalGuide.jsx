// Clinical Guide page
import { Link } from 'react-router-dom';

export default function ClinicalGuide() {
  return (
    <div className="bg-background pt-6 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">        {/* Header */}
        <div className="flex flex-col items-center text-center space-y-2 mb-12">
          <span className="text-primary font-bold text-xs uppercase tracking-wider font-headline bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100">
            Medical Guidelines
          </span>
          <h1 className="font-headline font-extrabold text-3xl lg:text-4xl text-on-surface tracking-tight">
            Clinical Consent & Context Guide
          </h1>
          <p className="font-body text-slate-500 text-base max-w-3xl mx-auto leading-relaxed">
            Understanding the ethical boundaries and clinical procedures regarding AI-assisted decision making.
          </p>
        </div>

        {/* Content */}
        <div className="bg-white border border-outline-variant rounded-xl p-8 lg:p-12 shadow-sm w-full max-w-4xl mx-auto space-y-8 text-slate-600 font-body leading-relaxed">
          
          <section className="space-y-4">
            <h2 className="font-headline font-bold text-xl text-on-surface">1. Purpose of the Guide</h2>
            <p>
              This Clinical Context Guide provides both patients and practitioners with a clear understanding of how MedicAssist's AI intelligence modules analyze medical data. It outlines the informed consent necessary to ensure ethical use of machine learning models in a clinical setting.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-headline font-bold text-xl text-on-surface">2. Informed Consent for Patients</h2>
            <p>
              When participating in AI-assisted diagnostics, patients must be aware that:
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>Data such as images, test metrics, and symptomatic histories are processed by computational models.</li>
              <li>All processed data is anonymized and stripped of Personally Identifiable Information (PII) before being used to train localized models, in accordance with HIPAA standards.</li>
              <li>The AI provides a <em>probability margin</em>, not a definitive final diagnosis.</li>
              <li>The ultimate clinical decision always rests with the attending human physician.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="font-headline font-bold text-xl text-on-surface">3. Clinical Responsibility for Practitioners</h2>
            <p>
              Medical professionals utilizing MedicAssist must adhere to the following operational boundaries:
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Validation:</strong> Physicians must independently verify critical anomalies highlighted by the AI (e.g., reviewing an X-ray manually even if the AI flags it).</li>
              <li><strong>Communication:</strong> Practitioners must transparently explain to patients that AI tools were used during their diagnostic evaluation.</li>
              <li><strong>Prescription Safeguards:</strong> AI-suggested prescriptions must be cross-referenced with the patient's existing medication register to prevent contraindications.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="font-headline font-bold text-xl text-on-surface">4. Model Limitations</h2>
            <p>
              Our diagnostic algorithms are highly capable but have inherent limitations. They are trained on historically available datasets and may exhibit reduced confidence when encountering rare anomalies, novel diseases, or unprecedented combinations of symptoms. AI is a supplemental tool designed to reduce practitioner fatigue, not to operate autonomously.
            </p>
          </section>

          <div className="bg-blue-50 border border-blue-100 p-6 rounded-lg text-sm mt-8">
            <p className="font-bold text-primary mb-2">Notice to Healthcare Providers</p>
            <p>
              If you identify a persistent discrepancy in the AI's diagnostic reasoning, please report it immediately to our clinical engineering team via the <Link to="/contact" className="text-primary hover:underline">Contact page</Link>.
            </p>
          </div>

          <div className="pt-8 border-t border-slate-100 text-sm text-slate-400 text-center">
            Last Updated: {new Date().toLocaleDateString()}
          </div>
        </div>

      </div>
    </div>
  );
}


