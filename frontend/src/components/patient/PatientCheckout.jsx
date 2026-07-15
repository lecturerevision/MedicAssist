import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../ui/Card';
import Button from '../ui/Button';
import FormInput from '../ui/FormInput';
import { useToast } from '../ui/Toast';
import { api } from '../../utils/api';

export default function PatientCheckout() {
  const [cartItems] = useState(() => {
    const existing = localStorage.getItem('cart');
    if (existing) {
      try {
        return JSON.parse(existing);
      } catch (parseErr) {
        console.warn('Failed to parse cart:', parseErr.message);
        return [];
      }
    }
    return [];
  });
  const [shippingAddress, setShippingAddress] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();
  const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.qty), 0);
  const shipping = subtotal > 0 ? 5.00 : 0;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const handlePay = async (e) => {
    if (e) e.preventDefault();
    if(cartItems.length === 0) {
      toast.error("Your cart is empty!");
      return;
    }
    if (!shippingAddress.trim()) {
      toast.error("Delivery address is required!");
      return;
    }
    if (!cardNumber.trim() || !expiry.trim() || !cvc.trim()) {
      toast.error("Payment card details are required!");
      return;
    }

    setIsSubmitting(true);
    try {
      // Map checkout items to match medicine_id and quantity for the backend db
      const formattedItems = cartItems.map(item => ({
        medicine_id: item.id,
        quantity: item.qty
      }));

      await api.pharmacy.placeOrder(formattedItems, total, shippingAddress);

      toast.success("Payment successful! Your order has been placed.");
      localStorage.setItem('cart', '[]');
      window.dispatchEvent(new Event('cartUpdated'));
      navigate('/patient/pharmacy');
    } catch (err) {
      console.error("Order error:", err);
      toast.error(err.message || "Failed to place your order. Please check stock levels.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <button 
          onClick={() => navigate('/patient/cart')}
          className="h-10 w-10 bg-white border border-outline-variant/30 text-on-surface rounded-full flex items-center justify-center hover:bg-slate-50 transition-colors shadow-sm hover-lift"
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <div>
          <h2 className="font-headline font-bold text-xl md:text-2xl text-on-surface">Secure Checkout</h2>
          <p className="text-sm text-outline mt-1">Review your items and complete your pharmacy order.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Order Items & Form Details */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Order Items */}
          <Card title="Order Items" icon="local_mall">
            <div className="divide-y divide-outline-variant/10">
              {cartItems.length === 0 ? (
                <div className="text-outline text-sm py-4">Your cart is empty.</div>
              ) : (
                cartItems.map(item => (
                  <div key={item.id} className="flex gap-4 items-center py-4 first:pt-0 last:pb-0">
                    <div className="h-14 w-14 bg-primary-container/20 border border-primary/10 rounded-xl flex items-center justify-center text-primary shrink-0">
                      <span className="material-symbols-outlined text-2xl">{item.icon || 'medication'}</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-headline font-bold text-sm text-on-surface">{item.name}</h4>
                      <p className="text-xs text-outline font-medium mt-0.5">{item.category} • {item.qty} {item.qty > 1 ? 'Packs' : 'Pack'}</p>
                    </div>
                    <div className="font-headline font-bold text-on-surface text-sm">${(item.price * item.qty).toFixed(2)}</div>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* Delivery & Payment Details */}
          <Card title="Delivery & Payment" icon="local_shipping">
            <form onSubmit={handlePay} className="space-y-5">
              <div>
                <FormInput 
                  label="Delivery Address"
                  type="textarea"
                  rows={3}
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Enter full address including street, apt #, city, state, zip..."
                />
              </div>
              <div className="border-t border-outline-variant/10 pt-4 space-y-4">
                <FormInput 
                  label="Card Details"
                  type="text"
                  required
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  placeholder="0000 0000 0000 0000"
                  icon="credit_card"
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormInput 
                    label="Expiry Date"
                    type="text"
                    required
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    placeholder="MM/YY"
                    icon="calendar_month"
                  />
                  <FormInput 
                    label="CVC"
                    type="text"
                    required
                    value={cvc}
                    onChange={(e) => setCvc(e.target.value)}
                    placeholder="123"
                    icon="lock"
                  />
                </div>
              </div>
            </form>
          </Card>
        </div>

        {/* Right Side: Payment Summary */}
        <div className="lg:col-span-1">
          <Card title="Summary" icon="payment" className="sticky top-24 shadow-clinical">
            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-sm py-1">
                <span className="text-outline font-medium">Subtotal</span>
                <span className="font-bold text-on-surface">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm py-1">
                <span className="text-outline font-medium">Shipping</span>
                <span className="font-bold text-on-surface">${shipping.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm py-1">
                <span className="text-outline font-medium">Tax</span>
                <span className="font-bold text-on-surface">${tax.toFixed(2)}</span>
              </div>
              <div className="border-t border-outline-variant/20 pt-4 flex justify-between items-center">
                <span className="font-bold text-on-surface">Total</span>
                <span className="font-headline font-black text-xl text-primary">${total.toFixed(2)}</span>
              </div>
            </div>
            
            <Button 
              onClick={handlePay} 
              variant="primary" 
              className="w-full justify-center text-base py-3"
              disabled={isSubmitting || cartItems.length === 0}
              icon={isSubmitting ? "sync" : "lock"}
            >
              {isSubmitting ? "Processing..." : `Pay $${total.toFixed(2)}`}
            </Button>
            
            <p className="text-[10px] text-center text-outline mt-4 flex items-center justify-center gap-1">
              <span className="material-symbols-outlined text-[14px] text-health-green">verified</span>
              Secure HIPAA Compliant Payment
            </p>
          </Card>
        </div>

      </div>
    </div>
  );
}
