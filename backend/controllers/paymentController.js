const Stripe = require('stripe');
const Booking = require('../models/Booking');

function getStripe() {
  const key = (process.env.STRIPE_SECRET_KEY || '').trim();
  if (!key) throw new Error('STRIPE_SECRET_KEY is not set');
  return new Stripe(key);
}

function toPaise(amountInRupees) {
  const n = Number(amountInRupees);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round(n * 100);
}

exports.createOrder = async (req, res) => {
  try {
    const stripe = getStripe();
    const { hotelId, hotelName, checkIn, checkOut, guests, totalPrice } = req.body || {};

    if (!hotelId || !hotelName || !checkIn || !checkOut || !guests || !totalPrice) {
      return res.status(400).json({ error: 'Missing required booking fields.' });
    }

    const amount = toPaise(totalPrice);
    if (!amount) return res.status(400).json({ error: 'Invalid totalPrice.' });

    const booking = await Booking.create({
      userId: req.user.id,
      hotelId,
      hotelName,
      checkIn,
      checkOut,
      guests,
      totalPrice,
      paymentStatus: 'pending',
      bookingStatus: 'pending',
      currency: 'INR',
    });

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: 'inr',
      automatic_payment_methods: { enabled: true },
      metadata: {
        bookingId: booking._id.toString(),
        userId: req.user.id.toString(),
        hotelId: String(hotelId),
      },
    });

    booking.stripePaymentIntentId = paymentIntent.id;
    await booking.save();

    res.status(200).json({
      bookingId: booking._id,
      paymentIntentId: paymentIntent.id,
      clientSecret: paymentIntent.client_secret,
      currency: 'INR',
      amount,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.verify = async (req, res) => {
  try {
    const stripe = getStripe();
    const { bookingId, paymentIntentId } = req.body || {};

    if (!bookingId || !paymentIntentId) {
      return res.status(400).json({ error: 'bookingId and paymentIntentId are required.' });
    }

    const booking = await Booking.findOne({ _id: bookingId, userId: req.user.id });
    if (!booking) return res.status(404).json({ error: 'Booking not found.' });

    if (booking.stripePaymentIntentId && booking.stripePaymentIntentId !== paymentIntentId) {
      return res.status(400).json({ error: 'PaymentIntent mismatch for this booking.' });
    }

    const pi = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (pi.status === 'succeeded') {
      booking.paymentStatus = 'paid';
      booking.bookingStatus = 'confirmed';
      booking.paidAt = booking.paidAt || new Date();
      booking.stripePaymentIntentId = paymentIntentId;
      await booking.save();
      return res.status(200).json({ success: true, booking });
    }

    booking.paymentStatus = pi.status === 'canceled' ? 'failed' : 'pending';
    booking.stripePaymentIntentId = paymentIntentId;
    await booking.save();

    return res.status(400).json({ success: false, error: `Payment not completed (status: ${pi.status}).` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

