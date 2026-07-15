import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { useToast } from '../ui/Toast';

export default function PatientCart() {
  const [cartItems, setCartItems] = useState([]);
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    const existing = localStorage.getItem('cart');
    if (existing) {
      try {
        setCartItems(JSON.parse(existing));
      } catch (e) {
        setCartItems([]);
      }
    } else {
      // Seed with initial items for demo
      const initialCart = [
        { id: 1, name: 'Amoxicillin 500mg', qty: 1, price: 12.99, icon: 'medication_liquid', category: 'Antibiotics' },
        { id: 2, name: 'Ibuprofen 200mg', qty: 2, price: 8.00, icon: 'prescriptions', category: 'Pain Relief' }
      ];
      setCartItems(initialCart);
      localStorage.setItem('cart', JSON.stringify(initialCart));
    }
  }, []);

  const saveCart = (items) => {
    setCartItems(items);
    localStorage.setItem('cart', JSON.stringify(items));
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const updateQuantity = (id, delta) => {
    const updated = cartItems.map(item => {
      if (item.id === id) {
        const newQty = item.qty + delta;
        return { ...item, qty: Math.max(1, newQty) };
      }
      return item;
    });
    saveCart(updated);
  };

  const removeItem = (id) => {
    const item = cartItems.find(i => i.id === id);
    const updated = cartItems.filter(item => item.id !== id);
    saveCart(updated);
    if (item) {
      toast.success(`${item.name} removed from cart`);
    }
  };

  const emptyCart = () => {
    if (window.confirm("Are you sure you want to empty your cart?")) {
      saveCart([]);
      toast.success("Cart cleared");
    }
  };

  const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.qty), 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline font-bold text-xl md:text-2xl text-on-surface">Your Shopping Cart</h2>
          <p className="text-sm text-outline mt-1">Manage your prescribed medicines and health products.</p>
        </div>
        {cartItems.length > 0 && (
          <Button 
            variant="outline" 
            onClick={emptyCart}
            className="text-error border-error/30 hover:bg-error-container/20 hover:text-error"
            icon="delete_sweep"
          >
            Empty Cart
          </Button>
        )}
      </div>

      {cartItems.length === 0 ? (
        <Card noPadding className="shadow-clinical">
          <div className="p-8 sm:p-16 flex flex-col items-center justify-center text-center space-y-6">
            <div className="h-20 w-20 bg-slate-100 rounded-full flex items-center justify-center">
              <span className="material-symbols-outlined text-4xl text-outline animate-pulse">shopping_cart</span>
            </div>
            <div className="space-y-2 flex flex-col items-center">
              <h3 className="font-headline font-bold text-xl md:text-2xl text-on-surface">Your cart is empty</h3>
              <p className="text-sm text-outline max-w-sm" style={{ width: '100%', maxWidth: '384px' }}>
                Looks like you haven't added any medicines or diagnostics to your cart yet.
              </p>
            </div>
            <Button 
              onClick={() => navigate('/patient/pharmacy')}
              variant="primary"
              icon="prescriptions"
            >
              Browse Pharmacy
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex justify-between items-center mb-1 px-1">
              <span className="text-sm font-bold text-outline uppercase tracking-wider">{cartItems.length} items in cart</span>
            </div>
            
            <Card className="p-0 overflow-hidden shadow-clinical">
              <div className="hidden sm:grid grid-cols-12 gap-4 p-4 border-b border-outline-variant/20 bg-slate-50/50 text-[10px] font-bold text-outline uppercase tracking-wider">
                <div className="col-span-6">Product Details</div>
                <div className="col-span-3 text-center">Quantity</div>
                <div className="col-span-3 text-right">Total</div>
              </div>

              <div className="divide-y divide-outline-variant/10">
                {cartItems.map(item => (
                  <div key={item.id} className="grid grid-cols-1 sm:grid-cols-12 gap-4 p-5 items-center hover:bg-slate-50/40 transition-colors">
                    <div className="col-span-6 flex gap-4 items-center">
                      <div className="h-14 w-14 bg-primary-container/20 border border-primary/10 rounded-xl flex items-center justify-center text-primary shrink-0">
                        <span className="material-symbols-outlined text-2xl">{item.icon || 'medication'}</span>
                      </div>
                      <div>
                        <h4 className="font-headline font-bold text-sm text-on-surface">{item.name}</h4>
                        <p className="text-xs text-outline font-medium mt-0.5">{item.category}</p>
                        <button onClick={() => removeItem(item.id)} className="text-error text-xs font-bold mt-2 hover:underline flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">delete</span> Remove
                        </button>
                      </div>
                    </div>
                    
                    <div className="col-span-3 flex justify-between sm:justify-center items-center mt-2 sm:mt-0">
                      <span className="sm:hidden text-xs text-outline font-bold uppercase">Qty:</span>
                      <div className="flex items-center gap-2 bg-white border border-outline-variant/30 rounded-lg p-1 shadow-sm">
                        <button onClick={() => updateQuantity(item.id, -1)} className="h-6 w-6 flex items-center justify-center rounded text-on-surface hover:bg-slate-100 transition-colors font-bold">-</button>
                        <span className="font-bold text-sm w-6 text-center">{item.qty}</span>
                        <button onClick={() => updateQuantity(item.id, 1)} className="h-6 w-6 flex items-center justify-center rounded text-on-surface hover:bg-slate-100 transition-colors font-bold">+</button>
                      </div>
                    </div>
                    
                    <div className="col-span-3 flex justify-between sm:justify-end items-center mt-2 sm:mt-0">
                      <span className="sm:hidden text-xs text-outline font-bold uppercase">Total:</span>
                      <span className="font-headline font-bold text-primary">${(item.price * item.qty).toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
          
          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card title="Order Summary" icon="receipt_long" className="sticky top-24 shadow-clinical">
              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-sm py-1">
                  <span className="text-outline font-medium">Subtotal</span>
                  <span className="font-bold text-on-surface">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm py-1">
                  <span className="text-outline font-medium">Tax (8%)</span>
                  <span className="font-bold text-on-surface">${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm py-1">
                  <span className="text-outline font-medium">Shipping</span>
                  <span className="font-bold text-health-green">Free</span>
                </div>
              </div>
              
              <div className="border-t border-outline-variant/20 pt-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-on-surface">Estimated Total</span>
                  <span className="font-headline font-black text-xl text-primary">${total.toFixed(2)}</span>
                </div>
              </div>
              
              <Button 
                onClick={() => navigate('/patient/checkout')}
                variant="primary"
                className="w-full justify-center"
                icon="lock"
              >
                Secure Checkout
              </Button>
              
              <Button 
                onClick={() => navigate('/patient/pharmacy')}
                variant="outline"
                className="w-full justify-center mt-3"
                icon="shopping_basket"
              >
                Continue Shopping
              </Button>
            </Card>
          </div>

        </div>
      )}
    </div>
  );
}
