import React, { useState } from 'react';

export default function Contact() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    department: 'General Inquiries',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      alert("Please fill in all clinical form fields.");
      return;
    }
    // Simulate contact form submit
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setForm({ name: '', email: '', department: 'General Inquiries', message: '' });
      alert("Your health support request has been logged successfully.");
    }, 1000);
  };

  const departments = [
    { title: "General Triage", phone: "+1 (555) 123-4567", email: "triage@medicassist.com" },
    { title: "Pharmacy & Medicine Inventory", phone: "+1 (555) 987-6543", email: "pharmacy@medicassist.com" },
    { title: "Technological Helpdesk", phone: "+1 (555) 555-8888", email: "support@medicassist.com" }
  ];

  return (
    <div className="bg-background pt-6 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col items-center text-center space-y-2 mb-12">
          <span className="text-primary font-bold text-xs uppercase tracking-wider font-headline bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100">
            Get in touch
          </span>
          <h1 className="font-headline font-extrabold text-3xl lg:text-4xl text-on-surface tracking-tight">
            Connecting Patients & Clinic Facilities
          </h1>
          <p className="font-body text-slate-500 text-base max-w-3xl mx-auto leading-relaxed">
            Need diagnostic assistance or seeking setup access for your healthcare network? Feel free to contact our triage desks.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left Side: Department Details & Addresses */}
          <div className="space-y-8">
            <div className="space-y-6">
              <h2 className="font-headline font-bold text-2xl text-on-surface">
                Clinical Department Registers
              </h2>
              <p className="font-body text-slate-500 text-sm">
                Each division operates specific triage pipelines to solve your clinical operations or medical needs.
              </p>
            </div>

            <div className="space-y-4">
              {departments.map((dept, idx) => (
                <div key={idx} className="bg-white border border-outline-variant p-5 rounded-xl shadow-sm space-y-2">
                  <h4 className="font-bold text-sm text-on-surface">{dept.title}</h4>
                  <div className="flex flex-col gap-1 text-xs text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px] text-primary">phone</span>
                      {dept.phone}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px] text-primary">mail</span>
                      {dept.email}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Address */}
            <div className="bg-slate-950 text-white rounded-xl p-6 shadow-md space-y-3">
              <span className="material-symbols-outlined text-secondary text-3xl">home_pin</span>
              <h4 className="font-headline font-bold text-md text-white">Central Clinic Headquarters</h4>
              <p className="text-xs text-slate-300 leading-relaxed font-body">
                MedicAssist Solutions Center<br />
                Building D, Suite 400<br />
                788 Medical Center Boulevard, Dallas, TX 75201
              </p>
            </div>
          </div>

          {/* Right Side: Interactive Inquiry Form */}
          <div className="bg-white border border-outline-variant rounded-xl p-8 shadow-sm">
            <h3 className="font-headline font-bold text-xl text-on-surface mb-6">
              Send an Inquiry Message
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Your Name</label>
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="johndoe@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Target Department</label>
                <select
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm text-on-surface focus:outline-none focus:border-primary"
                >
                  <option>General Inquiries</option>
                  <option>Practitioner Access Approval</option>
                  <option>Pharmacy Supplies Coordinator</option>
                  <option>Tech Platform Integration</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase">Your Message</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Describe your inquiry details here..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm text-on-surface focus:outline-none focus:border-primary resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitted}
                className="w-full bg-primary hover:bg-blue-700 text-white font-bold py-3 rounded-lg shadow-md transition-colors flex items-center justify-center gap-2"
              >
                {submitted ? (
                  <>
                    <span className="material-symbols-outlined animate-spin text-sm">sync</span>
                    Submitting Request...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-sm">send</span>
                    Send Clinical Inquiry
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
