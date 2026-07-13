import React, { useEffect, useMemo, useState } from 'react';
import Layout from '../components/layout/Layout';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { paymentAPI } from '../services/api';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useElements, useStripe } from '@stripe/react-stripe-js';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '');

function formatINR(amount) {
  const n = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
}

function PaymentInner({ bookingDraft }) {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();

  const [clientSecret, setClientSecret] = useState('');
  const [paymentIntentId, setPaymentIntentId] = useState('');
  const [bookingId, setBookingId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setError('');
        const res = await paymentAPI.createOrder(bookingDraft);
        if (!mounted) return;
        setClientSecret(res.data.clientSecret);
        setPaymentIntentId(res.data.paymentIntentId);
        setBookingId(res.data.bookingId);
      } catch (err) {
        if (!mounted) return;
        setError(err.response?.data?.error || 'Failed to start payment.');
      }
    })();
    return () => {
      mounted = false;
    };
  }, [bookingDraft]);

  const handlePay = async (e) => {
    e.preventDefault();
    setError('');
    if (!stripe || !elements) return;
    if (!clientSecret) return setError('Payment is not ready yet.');

    setLoading(true);
    try {
      const card = elements.getElement(CardElement);
      const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: { card },
      });

      if (stripeError) {
        setError(stripeError.message || 'Payment failed.');
        setLoading(false);
        return;
      }

      const intentId = paymentIntent?.id || paymentIntentId;
      await paymentAPI.verify({ bookingId, paymentIntentId: intentId });
      navigate('/user-bookings');
    } catch (err) {
      setError(err.response?.data?.error || 'Payment verification failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
      <div className="bg-surface-container-lowest p-8 rounded-[2rem] shadow-xl border border-outline-variant/20">
        <h2 className="text-2xl font-black text-on-surface mb-2">Payment</h2>
        <p className="text-on-surface-variant font-medium mb-8">Pay securely to confirm your booking.</p>

        {error ? (
          <div className="bg-error/20 text-error px-4 py-3 rounded-lg mb-6 text-sm font-semibold">{error}</div>
        ) : null}

        <form onSubmit={handlePay} className="space-y-6">
          <div className="bg-surface p-4 rounded-2xl border border-outline-variant/20">
            <label className="block text-xs font-black text-on-surface-variant uppercase tracking-widest mb-3">
              Card details
            </label>
            <CardElement
              options={{
                style: {
                  base: { fontSize: '16px', color: '#111827' },
                  invalid: { color: '#b91c1c' },
                },
              }}
            />
          </div>

          <button
            disabled={loading || !stripe || !clientSecret}
            type="submit"
            className="w-full bg-primary hover:bg-primary-container text-white py-4 rounded-xl font-black text-lg transition-all shadow-lg shadow-primary/30 disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <span className="material-symbols-outlined animate-spin">sync</span>
                Processing...
              </>
            ) : (
              <>
                Pay {formatINR(bookingDraft.totalPrice)}
                <span className="material-symbols-outlined">lock</span>
              </>
            )}
          </button>

          <p className="text-xs text-on-surface-variant text-center flex items-center gap-1 justify-center">
            <span className="material-symbols-outlined text-[14px]">encrypted</span>
            Payments are processed by Stripe in test mode.
          </p>
        </form>
      </div>

      <div className="bg-surface-container p-8 rounded-[2rem] border border-outline-variant/10 h-fit">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-black text-on-surface">Booking summary</h2>
            <p className="text-on-surface-variant text-sm font-medium mt-1">{bookingDraft.hotelName}</p>
          </div>
          <span className="bg-primary/10 text-primary px-4 py-2 rounded-full text-xs font-black">Secure</span>
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-on-surface-variant font-medium">Check-in</span>
            <span className="font-black text-on-surface">{new Date(bookingDraft.checkIn).toLocaleDateString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-on-surface-variant font-medium">Check-out</span>
            <span className="font-black text-on-surface">{new Date(bookingDraft.checkOut).toLocaleDateString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-on-surface-variant font-medium">Guests</span>
            <span className="font-black text-on-surface">{bookingDraft.guests}</span>
          </div>
        </div>

        <div className="pt-6 mt-6 border-t border-outline-variant/10 flex justify-between items-center">
          <span className="font-bold text-on-surface text-lg">Total</span>
          <span className="text-3xl font-black text-primary">{formatINR(bookingDraft.totalPrice)}</span>
        </div>

        <div className="mt-6">
          <Link
            to={`/book/hotel/${bookingDraft.hotelId}/checkout`}
            state={{ hotelName: bookingDraft.hotelName }}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold bg-surface-variant hover:bg-outline-variant/20 transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">edit</span>
            Edit booking details
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function Payment() {
  const location = useLocation();
  const navigate = useNavigate();

  const bookingDraft = useMemo(() => {
    return location.state?.bookingDraft || null;
  }, [location.state]);

  useEffect(() => {
    if (!bookingDraft) navigate('/discover');
  }, [bookingDraft, navigate]);

  if (!bookingDraft) return null;

  return (
    <Layout>
      <main className="pt-24 pb-20 px-4 md:px-8 max-w-7xl mx-auto min-h-screen">
        <div className="mb-6">
          <Link to={`/book/hotel/${bookingDraft.hotelId}`} className="flex items-center gap-2 text-primary font-bold w-max">
            <span className="material-symbols-outlined">arrow_back</span>
            Back to hotel
          </Link>
        </div>

        <Elements stripe={stripePromise}>
          <PaymentInner bookingDraft={bookingDraft} />
        </Elements>
      </main>
    </Layout>
  );
}

