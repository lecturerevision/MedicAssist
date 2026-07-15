import React, { useState } from 'react';

export default function AIPharmacy() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [addedItems, setAddedItems] = useState({});

  const handleAddToCart = (id) => {
    setAddedItems(prev => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setAddedItems(prev => ({ ...prev, [id]: false }));
    }, 2000);
  };

  const pharmacyItems = [
    {
      id: 1,
      name: "Amoxicillin 500mg",
      desc: "Broad-spectrum antibiotic for bacterial infections. Requires active prescription.",
      price: "$24.99",
      rxOnly: true,
      category: "Antibiotics",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDW4vaD8lEIcyx5LQH5C72nv2h5b5TO8NlnXd5aYbN0UU3F6xuC5nT_HnCwPhYVHV0XR02ipTXaCYuSNIOxavRiJAdrI4firlnjRuMkh7ZNbXHkrUCjFxeL3WfRlU27q2XGRHoPz8ZvHXprlmG-QStzXP3-0AHpgTJvX8wippOx1MyPio4XQvORnFJus8e6Sl4OAHqYqUeN8QDxBKhyKGpGqIB9LIaKiZcN3H2EmxFQshCrMLePNfZLCRnaGYeeZ9X_XKqItZ7Kkcg"
    },
    {
      id: 2,
      name: "Vitamin D3 Support",
      desc: "High potency bone and immune health supplement. 60 Softgels.",
      price: "$12.50",
      rxOnly: false,
      category: "Vitamins",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDCwH1uNXXKoNTcEkX9Jlvl4DFUdg0PAYBXbWL4s-ujLrwi8IixOjZQV19F7NLzbXaAPI4YiuaNw72mUhfZOUE22Qcu38Vy0SboIYKUwjMqbv0ggScn1gI3NjCLTy8fz_8xe1R2i-SRlnHUukExYbVy7vZn8mcYQ0z3Hom6g2IBTZSVjS07_fKKt3wysEqAJtBPf8rU2L2Su13k8BXMMe52jS-tlq9ypnhfA0bBljcHgxHJ90qx1znsb4-ajpxovDczp9a7QVScen4"
    },
    {
      id: 3,
      name: "Albuterol Inhaler",
      desc: "Rapid relief for bronchospasm and asthma symptoms. 200 Metered Doses.",
      price: "$45.00",
      rxOnly: true,
      category: "Respiratory",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBqMDyqTizTcL7GFctXSLUE9djCe21UlCZ3CvASm1iRVJx21Hb64dbyEJ5_M_cIZ7CdFYyjlbBuKPLSyoN81USQczFkREtprzJRlQxaueMU0df1JMikZXrqTp0W_9YXa4BsphFLaAnOtCvjPZTidvjDzyP0kJZ_pyRrAqbrlaoWXfcWI_ir3cLTger3vkk1VKDlCu9Gl54bBNIBk_swCWzOOP9HdBxk37jPdEj7zH0JO7gIvFOUCEyfeoNOIg2TwxxKxbwChQRMAaM"
    },
    {
      id: 4,
      name: "Probiotic Daily",
      desc: "50 Billion CFU gut health optimization. Time-release formula.",
      price: "$32.99",
      rxOnly: false,
      category: "Supplements",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCDV8fkRCWGdzqoDBsMldgIylKyJsDiJbNkgHVuwMi95P49Ix1AYy8WKJzAYBENUKu4l83KWayoOrkcxfFAkh23VN20WHQNaX_RXYWBC44z4vhm8hxR_IVcJZQ-yALl9zNoi5JwZzIMl8c6dkbgsIlLZesVqTR_Tfw_U4_datacFj3QsksGgOdwbulSgXxTinc5229Apy0sUv_SkAsNriSAL3ydWU3Lx-CKsYDa5gUlJOSjuZTxqfltUWBXGq00phPzAIsy8-Sr-0Y"
    },
    {
      id: 5,
      name: "Ibuprofen 400mg",
      desc: "Fast-acting pain relief and anti-inflammatory medication. 50 Tablets.",
      price: "$8.99",
      rxOnly: false,
      category: "Painkillers",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDCwH1uNXXKoNTcEkX9Jlvl4DFUdg0PAYBXbWL4s-ujLrwi8IixOjZQV19F7NLzbXaAPI4YiuaNw72mUhfZOUE22Qcu38Vy0SboIYKUwjMqbv0ggScn1gI3NjCLTy8fz_8xe1R2i-SRlnHUukExYbVy7vZn8mcYQ0z3Hom6g2IBTZSVjS07_fKKt3wysEqAJtBPf8rU2L2Su13k8BXMMe52jS-tlq9ypnhfA0bBljcHgxHJ90qx1znsb4-ajpxovDczp9a7QVScen4"
    },
    {
      id: 6,
      name: "Acetaminophen 500mg",
      desc: "Effective pain reliever and fever reducer. Extra strength formula.",
      price: "$9.50",
      rxOnly: false,
      category: "Painkillers",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBqMDyqTizTcL7GFctXSLUE9djCe21UlCZ3CvASm1iRVJx21Hb64dbyEJ5_M_cIZ7CdFYyjlbBuKPLSyoN81USQczFkREtprzJRlQxaueMU0df1JMikZXrqTp0W_9YXa4BsphFLaAnOtCvjPZTidvjDzyP0kJZ_pyRrAqbrlaoWXfcWI_ir3cLTger3vkk1VKDlCu9Gl54bBNIBk_swCWzOOP9HdBxk37jPdEj7zH0JO7gIvFOUCEyfeoNOIg2TwxxKxbwChQRMAaM"
    },
    {
      id: 7,
      name: "Azithromycin 250mg",
      desc: "Macrolide antibiotic used to treat various bacterial infections.",
      price: "$35.00",
      rxOnly: true,
      category: "Antibiotics",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDW4vaD8lEIcyx5LQH5C72nv2h5b5TO8NlnXd5aYbN0UU3F6xuC5nT_HnCwPhYVHV0XR02ipTXaCYuSNIOxavRiJAdrI4firlnjRuMkh7ZNbXHkrUCjFxeL3WfRlU27q2XGRHoPz8ZvHXprlmG-QStzXP3-0AHpgTJvX8wippOx1MyPio4XQvORnFJus8e6Sl4OAHqYqUeN8QDxBKhyKGpGqIB9LIaKiZcN3H2EmxFQshCrMLePNfZLCRnaGYeeZ9X_XKqItZ7Kkcg"
    },
    {
      id: 8,
      name: "Ciprofloxacin 500mg",
      desc: "Fluoroquinolone antibiotic for treating severe bacterial infections.",
      price: "$28.75",
      rxOnly: true,
      category: "Antibiotics",
      image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCDV8fkRCWGdzqoDBsMldgIylKyJsDiJbNkgHVuwMi95P49Ix1AYy8WKJzAYBENUKu4l83KWayoOrkcxfFAkh23VN20WHQNaX_RXYWBC44z4vhm8hxR_IVcJZQ-yALl9zNoi5JwZzIMl8c6dkbgsIlLZesVqTR_Tfw_U4_datacFj3QsksGgOdwbulSgXxTinc5229Apy0sUv_SkAsNriSAL3ydWU3Lx-CKsYDa5gUlJOSjuZTxqfltUWBXGq00phPzAIsy8-Sr-0Y"
    }
  ];

  // Filter items based on activeCategory and searchQuery
  const filteredItems = pharmacyItems.filter(item => {
    const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.desc.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const categories = ['All', 'Antibiotics', 'Painkillers'];

  return (
    <div className="bg-slate-50 min-h-screen pb-16">
      {/* Pharmacy Store Hero */}
      <div className="bg-white border-b border-outline-variant py-6 px-4 text-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <h1 className="font-headline font-extrabold text-4xl lg:text-5xl text-primary mb-4 tracking-tight">Pharmacy</h1>
          <p className="text-slate-500 font-body text-base mb-8 leading-relaxed page-subheading">
            Order medicine from our online pharmacy with secure dispensing and verified prescriptions.
          </p>
        </div>

        <div className="max-w-3xl mx-auto relative">
          <input 
            type="text" 
            placeholder="Search medicines..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-full py-4 pl-14 pr-4 focus:ring-2 focus:ring-primary focus:outline-none transition-all text-slate-800 shadow-sm"
          />
          <span className="material-symbols-outlined absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 text-xl">search</span>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <section className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">shopping_basket</span>
              Available Medicines
            </h3>
            <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 scroll-hide">
              {categories.map((category) => (
                <span 
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`px-5 py-2 rounded-full text-sm font-bold cursor-pointer transition-all whitespace-nowrap ${
                    activeCategory === category 
                      ? 'bg-primary text-white shadow-sm' 
                      : 'bg-white border border-slate-200 text-slate-600 hover:border-primary hover:text-primary'
                  }`}
                >
                  {category}
                </span>
              ))}
            </div>
          </div>
          
          {filteredItems.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredItems.map(item => (
                <div key={item.id} className="bg-white rounded-2xl overflow-hidden border border-slate-200 hover:shadow-xl transition-all duration-300 group flex flex-col">
                  <div className="h-48 overflow-hidden bg-slate-100 relative">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    {item.rxOnly && (
                      <div className="absolute top-3 right-3">
                        <span className="bg-slate-800/90 backdrop-blur text-white text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider shadow-sm border border-slate-700">Rx Only</span>
                      </div>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] uppercase tracking-wider font-bold text-primary bg-blue-50 px-2 py-0.5 rounded-md">{item.category}</span>
                    </div>
                    <h5 className="text-base font-bold text-slate-800 mb-1">{item.name}</h5>
                    <p className="text-xs text-slate-500 mb-4 line-clamp-2 leading-relaxed">{item.desc}</p>
                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100">
                      <span className="text-lg font-black text-primary">{item.price}</span>
                      <button 
                        onClick={() => handleAddToCart(item.id)}
                        className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
                          addedItems[item.id] 
                            ? 'bg-[#10B981] text-white' 
                            : 'bg-blue-50 text-primary hover:bg-primary hover:text-white'
                        }`}
                      >
                        {addedItems[item.id] ? (
                          <>
                            <span className="material-symbols-outlined text-[18px]">check</span>
                            <span className="font-bold text-xs">Added</span>
                          </>
                        ) : (
                          <>
                            <span className="material-symbols-outlined text-[18px]">add_shopping_cart</span>
                            <span className="font-bold text-xs">Add to cart</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-2xl border border-slate-200">
              <span className="material-symbols-outlined text-4xl text-slate-300 mb-2">search_off</span>
              <h4 className="text-lg font-bold text-slate-700">No medicines found</h4>
              <p className="text-sm text-slate-500 mt-1">Try adjusting your search or category filter.</p>
              <button 
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('All');
                }}
                className="mt-4 px-4 py-2 bg-blue-50 text-primary font-bold text-sm rounded-lg hover:bg-primary hover:text-white transition-colors"
              >
                Clear Filters
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
