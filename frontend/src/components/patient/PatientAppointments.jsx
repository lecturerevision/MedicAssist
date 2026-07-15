import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import FormInput from '../ui/FormInput';
import EmptyState from '../ui/EmptyState';
import { useToast } from '../ui/Toast';
import { api } from '../../utils/api';

export default function PatientAppointments() {
  const [filterStatus, setFilterStatus] = useState('All');
  const [appointments, setAppointments] = useState([]);
  const [editingAppt, setEditingAppt] = useState(null);
  const [deletingAppt, setDeletingAppt] = useState(null);
  const [history, setHistory] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const toast = useToast();

  const fetchAppointments = async () => {
    try {
      const data = await api.appointments.list();
      if (data && Array.isArray(data)) {
        const formatted = data.map(a => {
          const docName = a.doctors?.users?.full_name || 'Dr. Specialist';
          const docSpec = a.doctors?.specialty || 'General Checkup';
          const apptDateObj = new Date(a.appointment_date);
          const dateStr = apptDateObj.toISOString().split('T')[0];
          const timeStr = apptDateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          
          let statusText = 'Upcoming';
          if (a.status === 'completed') statusText = 'Completed';
          if (a.status === 'cancelled') statusText = 'Cancelled';

          return {
            id: a.id,
            doctor: docName,
            spec: docSpec,
            date: dateStr,
            time: timeStr,
            status: statusText,
            type: "Consultation",
            symptom: a.reasoning || "Routine check"
          };
        });
        setAppointments(formatted);
      } else {
        throw new Error("No array returned from appointments list");
      }
    } catch (err) {
      console.warn("Could not fetch appointments from backend:", err);
      // Show empty state — do not populate with fake data
      setAppointments([]);
    } finally {
    }

    // Load history from localStorage only (no dummy data)
    const existingHistory = localStorage.getItem('appointmentHistory');
    if (existingHistory) {
      try {
        setHistory(JSON.parse(existingHistory));
      } catch(e) {}
    } else {
      setHistory([]);
    }
  };

  useEffect(() => {
    fetchAppointments();
    
    // Add event listener to refresh appointments when updated globally
    window.addEventListener('appointmentsUpdated', fetchAppointments);
    return () => window.removeEventListener('appointmentsUpdated', fetchAppointments);
  }, []);

  const handleDelete = (id) => {
    const appt = appointments.find(a => a.id === id);
    if(appt) setDeletingAppt(appt);
  };

  const confirmDelete = async () => {
    if(!deletingAppt) return;
    const id = deletingAppt.id;
    const toDelete = appointments.find(a => a.id === id);
    
    try {
      if (typeof id === 'string' && id.includes('-')) {
        // Backend cancel
        await api.appointments.updateStatus(id, 'cancelled');
        toast.success('Appointment cancelled successfully.');
      } else {
        // Local cancel fallback
        const updated = appointments.filter(a => a.id !== id);
        setAppointments(updated);
        localStorage.setItem('appointments', JSON.stringify(updated));
        toast.success('Offline appointment cancelled.');
      }
    } catch(err) {
      console.warn("Could not cancel on backend, performing local deletion fallback:", err);
      const updated = appointments.filter(a => a.id !== id);
      setAppointments(updated);
      localStorage.setItem('appointments', JSON.stringify(updated));
      toast.success('Appointment cancelled offline.');
    }

    const newHistory = [{ ...toDelete, id: Date.now(), status: 'Cancelled' }, ...history];
    setHistory(newHistory);
    localStorage.setItem('appointmentHistory', JSON.stringify(newHistory));
    
    setDeletingAppt(null);
    fetchAppointments();
    window.dispatchEvent(new Event('appointmentsUpdated'));
  };

  const handleEditClick = (appt) => {
    setEditingAppt({ ...appt });
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    const updated = appointments.map(a => a.id === editingAppt.id ? editingAppt : a);
    setAppointments(updated);
    localStorage.setItem('appointments', JSON.stringify(updated));
    window.dispatchEvent(new Event('appointmentsUpdated'));
    setEditingAppt(null);
    toast.success('Appointment parameters updated.');
  };

  const filteredAppts = appointments.filter(a => {
    const matchesStatus = filterStatus === 'All' ? true : a.status === filterStatus;
    const matchesSearch = a.doctor.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          a.spec.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const pastAppts = appointments.filter(a => a.status === 'Completed' || a.status === 'Cancelled');
  const allHistory = [...pastAppts, ...history].sort((a, b) => new Date(b.date) - new Date(a.date));

  const upcomingCount = appointments.filter(a => a.status === 'Upcoming').length;
  const completedCount = allHistory.filter(h => h.status === 'Completed').length;

  return (
    <div className="space-y-6 animate-stagger">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="font-headline font-bold text-xl md:text-2xl text-on-surface">Appointments</h2>
          <p className="text-sm text-outline mt-1">Manage your upcoming and past medical visits.</p>
        </div>
        <Link to="/patient/book-appointment">
          <Button icon="add" variant="primary">Book New</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Quick Summary & History */}
        <div className="lg:col-span-1 space-y-6">
          <Card title="Quick Summary" icon="insights">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-surface-container-low p-4 rounded-xl flex flex-col items-center justify-center text-center">
                <span className="text-3xl font-bold text-primary">{upcomingCount}</span>
                <span className="text-[10px] font-bold text-outline uppercase mt-1 tracking-wider">Upcoming</span>
              </div>
              <div className="bg-surface-container-low p-4 rounded-xl flex flex-col items-center justify-center text-center">
                <span className="text-3xl font-bold text-health-green">{completedCount}</span>
                <span className="text-[10px] font-bold text-outline uppercase mt-1 tracking-wider">Completed</span>
              </div>
            </div>
          </Card>
          
          <Card title="Appointment History" icon="history" className="flex-1">
             <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 scroll-hide">
               {allHistory.length > 0 ? allHistory.map(item => (
                 <div key={item.id} className="p-3 bg-slate-50/70 rounded-xl border border-outline-variant/10 flex justify-between items-center hover:bg-slate-100 transition-colors">
                   <div>
                     <p className="text-sm font-bold text-on-surface line-clamp-1">{item.doctor}</p>
                     <p className="text-[11px] text-outline mt-0.5">{item.date} • {item.time}</p>
                   </div>
                   <span className={`badge-${
                     item.status === 'Completed' ? 'success' : 'danger'
                   }`}>
                     {item.status}
                   </span>
                 </div>
               )) : (
                 <EmptyState 
                    icon="history_toggle_off"
                    title="No History"
                    description="Your appointment history will appear here."
                    variant="compact"
                 />
               )}
             </div>
          </Card>
        </div>

        {/* Appointments List */}
        <div className="lg:col-span-2">
          <Card className="h-full">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <h3 className="font-headline font-bold text-base text-on-surface">Your Appointments</h3>
              
              <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                <FormInput
                  type="select"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  options={['All', 'Upcoming', 'Completed', 'Cancelled']}
                  className="w-full sm:w-36"
                />
                
                <FormInput
                  type="text"
                  placeholder="Search doctor or spec..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  icon="search"
                  className="w-full sm:w-64"
                />
              </div>
            </div>

            <div className="space-y-3">
              {filteredAppts.map(appt => (
                <div key={appt.id} className={`flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 rounded-xl border transition-all duration-200 gap-4 ${
                    appt.status === 'Upcoming' ? 'border-primary/20 bg-primary-container/5 hover:border-primary/40' : 'bg-slate-50/60 border-outline-variant/15 hover:border-outline-variant/30'
                }`}>
                  <div className="flex items-center gap-4">
                    <div className={`h-12 w-12 rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0 ${
                        appt.status === 'Upcoming' ? 'bg-primary text-white' : 'bg-slate-200 text-on-surface/70'
                    }`}>
                      {appt.doctor.split(' ')[1]?.[0] || appt.doctor[0]}
                    </div>
                    <div>
                      <h4 className="font-headline font-bold text-sm text-on-surface">{appt.doctor}</h4>
                      <p className="text-[11px] text-outline mt-0.5">{appt.spec} • {appt.type}</p>
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:items-end gap-1 w-full sm:w-auto">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px] text-outline">event</span>
                      <span className="text-sm font-semibold text-on-surface">{appt.date} at {appt.time}</span>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end w-full gap-3 mt-2 sm:mt-0">
                      <span className={`badge-${
                        appt.status === 'Upcoming' ? 'info' : 
                        appt.status === 'Completed' ? 'success' : 
                        'danger'
                      }`}>
                        {appt.status}
                      </span>
                      
                      {appt.status === 'Upcoming' && (
                        <div className="flex gap-1 border-l border-outline-variant/20 pl-3 ml-1">
                          <button onClick={() => handleEditClick(appt)} className="text-outline hover:text-primary transition-colors p-1.5 rounded hover:bg-primary-container/20" title="Edit">
                            <span className="material-symbols-outlined text-[18px]">edit</span>
                          </button>
                          <button onClick={() => handleDelete(appt.id)} className="text-outline hover:text-health-red transition-colors p-1.5 rounded hover:bg-health-red-light" title="Cancel">
                            <span className="material-symbols-outlined text-[18px]">cancel</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {filteredAppts.length === 0 && (
                <EmptyState 
                  icon="calendar_month"
                  title="No Appointments Found"
                  description="We couldn't find any appointments matching your filters."
                />
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal 
        isOpen={!!deletingAppt} 
        onClose={() => setDeletingAppt(null)} 
        title="Cancel Appointment"
        icon="event_busy"
        footerActions={
          <>
            <Button variant="ghost" onClick={() => setDeletingAppt(null)}>Close</Button>
            <Button variant="danger" onClick={confirmDelete}>Cancel Appointment</Button>
          </>
        }
      >
        <p className="text-sm text-on-surface">
          Are you sure you want to cancel your appointment with <strong>{deletingAppt?.doctor}</strong> on <strong>{deletingAppt?.date}</strong>?
        </p>
        <p className="text-xs text-outline mt-2">This action cannot be undone.</p>
      </Modal>

      {/* Edit Appointment Modal */}
      <Modal
        isOpen={!!editingAppt}
        onClose={() => setEditingAppt(null)}
        title="Edit Appointment"
        icon="edit_calendar"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <FormInput 
            label="Doctor"
            value={editingAppt?.doctor || ''}
            onChange={(e) => setEditingAppt({...editingAppt, doctor: e.target.value})}
            required
            icon="person"
          />
          <FormInput 
            label="Specialty"
            value={editingAppt?.spec || ''}
            onChange={(e) => setEditingAppt({...editingAppt, spec: e.target.value})}
            required
            icon="medical_services"
          />
          <div className="grid grid-cols-2 gap-4">
            <FormInput 
              label="Date"
              type="date"
              value={editingAppt?.date || ''}
              onChange={(e) => setEditingAppt({...editingAppt, date: e.target.value})}
              required
            />
            <FormInput 
              label="Time"
              type="time"
              value={editingAppt?.time || ''}
              onChange={(e) => setEditingAppt({...editingAppt, time: e.target.value})}
              required
            />
          </div>
          <div className="flex gap-3 justify-end pt-2 border-t border-slate-100 mt-6">
            <Button variant="ghost" onClick={() => setEditingAppt(null)}>Cancel</Button>
            <Button type="submit" variant="primary">Save Changes</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
