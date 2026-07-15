import { useState, useEffect } from 'react';
import Button from '../ui/Button';
import FormInput from '../ui/FormInput';
import EmptyState from '../ui/EmptyState';
import { useToast } from '../ui/Toast';
import { api } from '../../utils/api';

export default function PatientPharmacy() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [medicinesList, setMedicinesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();
  
  const categories = ['All', 'Pain Relief', 'Antibiotics', 'Allergy', 'Cardiology', 'Diabetes'];
  
  // Helper: map an admin inventory item → patient pharmacy item shape
  const mapAdminItem = (m) => {
    let uiCat = m.category || 'General';
    if (m.category === 'Cardiovascular') uiCat = 'Cardiology';
    else if (m.category === 'Analgesic') uiCat = 'Pain Relief';
    else if (m.category === 'Antibiotic') uiCat = 'Antibiotics';
    else if (m.category === 'Respiratory') uiCat = 'Allergy';
    else if (m.category === 'Antidiabetic') uiCat = 'Diabetes';
    const stock = m.stock_quantity ?? m.quantity ?? m.stock ?? 0;
    return {
      id: m.id,
      name: m.name,
      cat: uiCat,
      usage: m.description || m.usage || 'Clinical medication.',
      doctor: m.requires_prescription ? 'Dr. Sarah Chen' : (m.doctor || 'Over the counter'),
      stock,
      price: parseFloat(m.price) || 15,
      img: m.img || 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=200&auto=format&fit=crop'
    };
  };

  const loadMeds = async () => {
    try {
      const data = await api.pharmacy.getMedicines();
      if (data && Array.isArray(data) && data.length > 0) {
        const formatted = data.map(m => {
          const stock = m.inventory
            ? (Array.isArray(m.inventory) ? m.inventory[0]?.stock_quantity : m.inventory.stock_quantity)
            : 0;
          let uiCat = 'General';
          if (m.category === 'Cardiovascular') uiCat = 'Cardiology';
          else if (m.category === 'Analgesic') uiCat = 'Pain Relief';
          else if (m.category === 'Antibiotic') uiCat = 'Antibiotics';
          else if (m.category === 'Respiratory') uiCat = 'Allergy';
          else if (m.category === 'Antidiabetic') uiCat = 'Diabetes';
          else uiCat = m.category || 'General';
          return {
            id: m.id, name: m.name, cat: uiCat,
            usage: m.description || 'Clinical medication.',
            doctor: m.requires_prescription ? 'Dr. Sarah Chen' : 'Over the counter',
            stock: stock ?? 0, price: m.price || 15,
            img: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=200&auto=format&fit=crop'
          };
        });
        setMedicinesList(formatted);
        return;
      }
      throw new Error('Medicines array empty');
    } catch (err) {
      console.warn('Backend pharmacy unavailable, checking admin-synced inventory:', err.message);

      // ── Priority 1: Admin-synced inventory from localStorage ──
      const adminStock = localStorage.getItem('pharmacyInventoryList');
      if (adminStock) {
        try {
          const parsed = JSON.parse(adminStock);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setMedicinesList(parsed.map(mapAdminItem));
            setLoading(false);
            return;
          }
        } catch (e) { console.warn('Failed to parse admin pharmacy inventory:', e); }
      }

      // ── Priority 2: Hardcoded mock fallback ──
      setMedicinesList([
        { id: 1, name: 'Paracetamol 500mg',  cat: 'Pain Relief', usage: 'Mild pain relief and temperature reduction', doctor: 'Over the counter', stock: 120, price: 12, img: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=200&auto=format&fit=crop' },
        { id: 2, name: 'Amoxicillin 500mg',  cat: 'Antibiotics', usage: 'Wide-spectrum oral penicillin antibiotic',  doctor: 'Dr. Sarah Chen',  stock: 45,  price: 24, img: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=200&auto=format&fit=crop' },
        { id: 3, name: 'Cetirizine 10mg',    cat: 'Allergy',     usage: 'Non-drowsy 24h antihistamine relief',       doctor: 'Over the counter', stock: 80,  price: 18, img: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=200&auto=format&fit=crop' },
        { id: 4, name: 'Atorvastatin 20mg',  cat: 'Cardiology',  usage: 'Prescribed lipid-lowering compound',        doctor: 'Dr. James Miller', stock: 5,   price: 35, img: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=200&auto=format&fit=crop' },
        { id: 5, name: 'Metformin 850mg',    cat: 'Diabetes',    usage: 'First-line blood glucose regulator',        doctor: 'Dr. Emily Wong',   stock: 0,   price: 29, img: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?q=80&w=200&auto=format&fit=crop' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMeds();
    // Live-refresh whenever admin changes the inventory
    window.addEventListener('pharmacyUpdated', loadMeds);
    return () => window.removeEventListener('pharmacyUpdated', loadMeds);
  }, []);

  const filteredMeds = medicinesList.filter(m => {
    const matchesSearch = m.name.toLowerCase().includes(search.toLowerCase()) || m.usage.toLowerCase().includes(search.toLowerCase());
    const matchesCat = category === 'All' || m.cat === category;
    return matchesSearch && matchesCat;
  });

  const addToCart = (med) => {
    const existing = localStorage.getItem('cart');
    let cart = [];
    if (existing) {
      try {
        cart = JSON.parse(existing);
      } catch (parseErr) {
        console.warn('Failed to parse cart:', parseErr.message);
      }
    }
    const itemIndex = cart.findIndex(i => i.id === med.id);
    if (itemIndex > -1) {
      cart[itemIndex].qty += 1;
    } else {
      cart.push({
        id: med.id,
        name: med.name,
        qty: 1,
        price: med.price,
        icon: med.cat === 'Antibiotics' ? 'medication_liquid' : 'prescriptions',
        category: med.cat
      });
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cartUpdated'));
    toast.success(`${med.name} added to cart!`);
  };

  const activePrescriptions = medicinesList.filter(m => m.doctor !== "Over the counter").slice(0, 2);

  return (
    <div className="space-y-6 animate-stagger">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="font-headline font-bold text-xl md:text-2xl text-on-surface">Pharmacy & Medicines</h2>
          <p className="text-sm text-outline mt-1">Order prescriptions and over-the-counter medications.</p>
        </div>
      </div>

      {/* Active Prescriptions Section */}
      {activePrescriptions.length > 0 && (
        <section className="bg-primary-container/10 border border-primary/20 rounded-2xl p-5 md:p-6 shadow-sm">
          <h3 className="font-headline font-bold text-base text-primary mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined">assignment</span>
            Your Active Prescriptions
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activePrescriptions.map(med => (
              <div key={`presc-${med.id}`} className="bg-white p-4 rounded-xl border border-outline-variant/20 flex justify-between items-center hover:border-primary/40 transition-colors">
                <div>
                  <h4 className="font-bold text-sm text-on-surface">{med.name}</h4>
                  <p className="text-xs text-outline mt-0.5">Prescribed by {med.doctor}</p>
                </div>
                <Button 
                  size="sm" 
                  variant="primary" 
                  onClick={() => addToCart(med)}
                  icon="shopping_cart"
                >
                  Quick Refill
                </Button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Store Controls */}
      <div className="flex flex-col md:flex-row justify-between gap-4 mb-2">
        <div className="flex gap-2 overflow-x-auto pb-2 scroll-hide w-full md:w-auto">
          {categories.map(c => (
            <button 
              key={c}
              onClick={() => setCategory(c)}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-bold transition-all duration-200 ${
                category === c ? 'bg-primary text-white shadow-md scale-[1.02]' : 'bg-white border border-outline-variant/30 text-on-surface hover:bg-slate-50 hover:border-outline-variant'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="w-full md:w-72 flex-shrink-0">
          <FormInput 
            type="text" 
            placeholder="Search medicines..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon="search"
          />
        </div>
      </div>

      {/* Medicine Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {loading ? (
          <div className="col-span-full text-center py-16 text-outline font-medium flex flex-col items-center gap-2">
            <span className="material-symbols-outlined animate-spin text-primary text-3xl">sync</span>
            <span>Retrieving medicine catalog...</span>
          </div>
        ) : filteredMeds.map(med => (
          <div key={med.id} className="bg-white border border-outline-variant/20 rounded-2xl overflow-hidden flex flex-col hover:shadow-clinical-md transition-all duration-300 hover-lift group">
            <div className="relative h-44 bg-slate-50 overflow-hidden">
              <img src={med.img} alt={med.name} className="w-full h-full object-cover mix-blend-multiply opacity-90 group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute top-3 right-3">
                <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full uppercase shadow-sm ${
                  med.stock > 10 ? 'bg-health-green text-white' : 
                  med.stock > 0 ? 'bg-health-amber text-white' : 
                  'bg-health-red text-white'
                }`}>
                  {med.stock > 10 ? 'In Stock' : med.stock > 0 ? `Low Stock (${med.stock})` : 'Out of Stock'}
                </span>
              </div>
            </div>
            
            <div className="p-4 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-1">
                <h4 className="font-headline font-bold text-sm text-on-surface leading-tight pr-2">{med.name}</h4>
                <span className="font-bold text-primary text-base">${med.price}</span>
              </div>
              <span className="inline-block px-2 py-0.5 bg-slate-100 text-outline text-[10px] rounded uppercase font-bold self-start mb-2">{med.cat}</span>
              <p className="text-xs text-outline mb-4 flex-1 line-clamp-2">{med.usage}</p>
              
              <div className="border-t border-outline-variant/10 pt-3 mt-auto space-y-3">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-outline uppercase">
                  <span className="material-symbols-outlined text-[14px]">prescriptions</span>
                  {med.doctor}
                </div>
                <Button 
                  disabled={med.stock === 0}
                  onClick={() => addToCart(med)}
                  variant={med.stock > 0 ? 'primary' : 'outline'}
                  className="w-full"
                  icon={med.stock > 0 ? "add_shopping_cart" : "block"}
                >
                  {med.stock > 0 ? 'Add to Cart' : 'Unavailable'}
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {!loading && filteredMeds.length === 0 && (
        <EmptyState 
          icon="medication"
          title="No Medicines Found"
          description={`We couldn't find any medicines matching "${search}" in the ${category} category.`}
        />
      )}
    </div>
  );
}
