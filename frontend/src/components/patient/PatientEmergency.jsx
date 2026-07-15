import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import { useToast } from '../ui/Toast';

export default function PatientEmergency() {
  const navigate = useNavigate();
  const toast = useToast();
  const [showAmbulanceModal, setShowAmbulanceModal] = useState(false);

  const handleRequestAmbulance = () => {
    setShowAmbulanceModal(false);
    toast.success("Ambulance dispatch requested. They are on the way.");
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div className="bg-error-container/20 border border-error/30 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center md:items-start gap-4 md:gap-6 shadow-sm">
        <div className="h-16 w-16 bg-error text-white rounded-full flex items-center justify-center shrink-0 shadow-lg shadow-error/30 animate-pulse">
           <span className="material-symbols-outlined text-4xl">warning</span>
        </div>
        <div className="text-center md:text-left">
          <h2 className="font-headline font-black text-2xl text-error">Emergency Assistance</h2>
          <p className="text-on-surface mt-2 font-medium leading-relaxed">
            If you are experiencing a life-threatening medical emergency, call your local emergency services (e.g., 911) immediately. Do not wait for an app response.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Hospital Emergency Line */}
        <div style={{
          background: '#fff', border: '1px solid rgba(220,38,38,0.2)', borderRadius: '16px',
          boxShadow: '0 1px 6px rgba(0,0,0,0.06)', padding: '32px 24px',
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          textAlign: 'center', width: '100%', boxSizing: 'border-box'
        }}>
          <div style={{
            height: '64px', width: '64px', borderRadius: '50%', flexShrink: 0,
            background: 'rgba(220,38,38,0.1)', display: 'flex',
            alignItems: 'center', justifyContent: 'center', marginBottom: '20px'
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: '36px', color: '#dc2626' }}>phone_in_talk</span>
          </div>
          <h3 style={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700, fontSize: '20px', color: '#0d1c2f', marginBottom: '12px', width: '100%' }}>
            Hospital Emergency Line
          </h3>
          <p style={{ fontSize: '14px', color: '#737686', lineHeight: 1.7, marginBottom: '28px', width: '100%', maxWidth: '340px', whiteSpace: 'normal', wordBreak: 'break-word' }}>
            Directly connect to our 24/7 clinical emergency response team for immediate medical guidance and instructions.
          </p>
          <a href="tel:+15550199000" style={{ width: '100%', marginTop: 'auto', textDecoration: 'none' }}>
            <Button variant="danger" icon="call" className="w-full text-base py-3">
              Call +1 (555) 019-9000
            </Button>
          </a>
        </div>

        {/* Dispatch Ambulance */}
        <div style={{
          background: '#fff', border: '1px solid rgba(249,115,22,0.2)', borderRadius: '16px',
          boxShadow: '0 1px 6px rgba(0,0,0,0.06)', padding: '32px 24px',
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          textAlign: 'center', width: '100%', boxSizing: 'border-box'
        }}>
          <div style={{
            height: '64px', width: '64px', borderRadius: '50%', flexShrink: 0,
            background: '#fff7ed', display: 'flex',
            alignItems: 'center', justifyContent: 'center', marginBottom: '20px'
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: '36px', color: '#ea580c' }}>local_hospital</span>
          </div>
          <h3 style={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700, fontSize: '20px', color: '#0d1c2f', marginBottom: '12px', width: '100%' }}>
            Dispatch Ambulance
          </h3>
          <p style={{ fontSize: '14px', color: '#737686', lineHeight: 1.7, marginBottom: '28px', width: '100%', maxWidth: '340px', whiteSpace: 'normal', wordBreak: 'break-word' }}>
            Request an urgent ambulance dispatch to your registered home address or current location.
          </p>
          <div style={{ width: '100%', marginTop: 'auto' }}>
            <Button
              className="w-full text-base py-3 bg-orange-500 hover:bg-orange-600 border-none text-white shadow-md hover:shadow-lg"
              icon="airport_shuttle"
              onClick={() => setShowAmbulanceModal(true)}
            >
              Request Dispatch Now
            </Button>
          </div>
        </div>

        {/* Urgent Medicine Recommender — full width */}
        <div style={{
          gridColumn: '1 / -1', background: '#fff',
          border: '1px solid rgba(37,99,235,0.15)', borderRadius: '16px',
          boxShadow: '0 1px 6px rgba(0,0,0,0.06)', padding: '32px 24px',
          display: 'flex', flexDirection: 'row', alignItems: 'center',
          gap: '24px', width: '100%', boxSizing: 'border-box', flexWrap: 'wrap'
        }}>
          <div style={{
            height: '72px', width: '72px', borderRadius: '50%', flexShrink: 0,
            background: '#e0e7ff', display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: '36px', color: '#2563EB' }}>medication</span>
          </div>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <h3 style={{ fontFamily: 'Manrope, sans-serif', fontWeight: 700, fontSize: '18px', color: '#0d1c2f', marginBottom: '8px', width: '100%' }}>
              Urgent Medicine Recommender
            </h3>
            <p style={{ fontSize: '14px', color: '#737686', lineHeight: 1.7, marginBottom: '20px', width: '100%', whiteSpace: 'normal', wordBreak: 'break-word' }}>
              Having an unexpected allergic reaction, sudden pain, or symptom flare-up? Use our AI diagnostic tool to find an immediate over-the-counter recommendation or get priority pharmacy delivery.
            </p>
            <Button variant="primary" icon="robot_2" onClick={() => navigate('/patient/ai-diagnostics')} className="px-8">
              Open AI Diagnostics
            </Button>
          </div>
        </div>

      </div>

      <Modal
        isOpen={showAmbulanceModal}
        onClose={() => setShowAmbulanceModal(false)}
        title="Confirm Dispatch"
        icon="warning"
        iconColor="text-orange-600"
        iconBg="bg-orange-100"
        footerActions={
           <>
              <Button variant="outline" onClick={() => setShowAmbulanceModal(false)}>Cancel</Button>
              <Button className="bg-orange-500 hover:bg-orange-600 border-none text-white shadow-md" onClick={handleRequestAmbulance}>Confirm Request</Button>
           </>
        }
      >
        <p className="text-sm text-on-surface leading-relaxed">
          Are you sure you want to request an emergency ambulance dispatch to your registered home address? False dispatches may incur severe penalties.
        </p>
      </Modal>

    </div>
  );
}
