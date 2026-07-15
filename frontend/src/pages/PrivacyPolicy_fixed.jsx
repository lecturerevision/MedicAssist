// Privacy Policy page
import { Link } from 'react-router-dom';

export default function PrivacyPolicy() {
  return (
    <div className="bg-background py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        
        {/* Header */}
        <div className="flex flex-col items-center text-center space-y-2 mb-12">
          <span className="text-primary font-bold text-xs uppercase tracking-wider font-headline bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100">
            Legal & Compliance
          </span>
          <h1 className="font-headline font-extrabold text-3xl lg:text-4xl text-on-surface tracking-tight">
            Privacy Policy
          </h1>
          <p className="font-body text-slate-500 text-base max-w-3xl mx-auto leading-relaxed">
            Your trust is our top priority. Learn how MedicAssist collects, uses, and protects your personal and health-related data.
          </p>
        </div>

        {/* Content */}
        <div className="bg-white border border-outline-variant rounded-xl p-8 lg:p-12 shadow-sm max-w-4xl mx-auto space-y-8 text-slate-600 font-body leading-relaxed">
          
          <section className="space-y-4">
            <h2 className="font-headline font-bold text-xl text-on-surface">1. Introduction</h2>
            <p>
              Welcome to MedicAssist. We are committed to protecting your personal information and your right to privacy. If you have any questions or concerns about this privacy notice, or our practices with regards to your personal information, please contact our support team.
            </p>
            <p>
              When you visit our website and use our clinical services, you trust us with your personal information. We take your privacy very seriously. In this privacy notice, we seek to explain to you in the clearest way possible what information we collect, how we use it, and what rights you have in relation to it.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-headline font-bold text-xl text-on-surface">2. Information We Collect</h2>
            <p>
              We collect personal information that you voluntarily provide to us when you register on the MedicAssist platform, express an interest in obtaining information about us or our products and Services, when you participate in activities on the platform, or otherwise when you contact us.
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Personal Data:</strong> Name, email address, phone number, and contact preferences.</li>
              <li><strong>Health Information:</strong> Diagnostic scan logs, symptom reports, pharmacy orders, and consultation records.</li>
              <li><strong>Usage Data:</strong> Information automatically collected when you visit, use, or navigate the platform (e.g., IP address, browser type).</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="font-headline font-bold text-xl text-on-surface">3. How We Use Your Information</h2>
            <p>
              We use personal information collected via our platform for a variety of business and clinical purposes described below:
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>To facilitate account creation and logon process.</li>
              <li>To provide medical diagnostic AI services and accurate clinical analysis.</li>
              <li>To fulfill and manage your pharmacy and medicine orders.</li>
              <li>To respond to user inquiries and offer clinical support.</li>
              <li>To ensure HIPAA compliance and data security.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="font-headline font-bold text-xl text-on-surface">4. Data Security & HIPAA Compliance</h2>
            <p>
              We have implemented appropriate technical and organizational security measures designed to protect the security of any personal and health information we process. MedicAssist complies with the Health Insurance Portability and Accountability Act (HIPAA) requirements for safeguarding protected health information (PHI).
            </p>
            <p>
              Although we will do our best to protect your personal information, transmission of personal information to and from our platform is at your own risk. You should only access the platform within a secure environment.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-headline font-bold text-xl text-on-surface">5. Contact Us</h2>
            <p>
              If you have questions or comments about this notice, you may email our Data Protection Officer at <strong>privacy@medicassist.com</strong> or contact us through the <Link to="/contact" className="text-primary hover:underline">Contact page</Link>.
            </p>
          </section>

          <div className="pt-8 border-t border-slate-100 text-sm text-slate-400 text-center">
            Last Updated: {new Date().toLocaleDateString()}
          </div>
        </div>

      </div>
    </div>
  );
}
