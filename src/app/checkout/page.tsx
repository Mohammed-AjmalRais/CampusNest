"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { 
  ShieldAlert, 
  Loader2, 
  Lock, 
  Smartphone, 
  QrCode, 
  CreditCard, 
  CheckCircle2, 
  CheckCircle,
  HelpCircle 
} from "lucide-react";

interface Booking {
  id: string;
  studentName: string;
  studentPhone: string;
  amountPaid: number;
  checkInDate: string;
  room: {
    sharingType: string;
    priceMonthly: number;
    pg: {
      name: string;
      address: string;
    };
  };
}

function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const bookingId = searchParams.get("bookingId") || "";
  const phone = searchParams.get("phone") || "";

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("upi_app"); // "upi_app" | "qr" | "netbanking"
  const [paying, setPaying] = useState(false);
  const [paymentStep, setPaymentStep] = useState(0); // 0: Idle, 1: Loading, 2: Success

  useEffect(() => {
    if (!bookingId) {
      setError("Missing booking credentials.");
      setLoading(false);
      return;
    }

    const fetchBooking = async () => {
      try {
        const url = `/api/bookings?bookingId=${bookingId}&phone=${encodeURIComponent(phone)}`;
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          setBooking(data);
        } else {
          setError("Failed to retrieve booking information. Please make sure the link is correct.");
        }
      } catch (err) {
        setError("Error loading payment transaction.");
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [bookingId, phone]);

  const handleMockPayment = async () => {
    setPaying(true);
    setPaymentStep(1); // Processing

    const randomTxnId = "TXN_NEST_" + Math.floor(100000000000 + Math.random() * 900000000000);

    setTimeout(async () => {
      try {
        const res = await fetch("/api/bookings/payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bookingId,
            transactionId: randomTxnId,
          }),
        });

        if (res.ok) {
          setPaymentStep(2); // Success!
          setTimeout(() => {
            router.push(`/bookings/${bookingId}?phone=${encodeURIComponent(booking?.studentPhone || phone)}&paid=true`);
          }, 1500);
        } else {
          const data = await res.json();
          setError(data.error || "Payment verification failed. Please try again.");
          setPaymentStep(0);
          setPaying(false);
        }
      } catch (err) {
        setError("Payment connection timeout. Please check your internet connection.");
        setPaymentStep(0);
        setPaying(false);
      }
    }, 2000);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-4 bg-pearl min-h-screen">
        <Loader2 className="animate-spin w-8 h-8 text-midnight/60" />
        <p className="text-xs text-midnight/60 font-semibold tracking-wide">Loading secure gateway...</p>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-white border border-beige/40 rounded-2xl text-center shadow-sm space-y-6">
        <div className="w-12 h-12 rounded-full bg-beige/35 flex items-center justify-center mx-auto text-midnight">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-sans font-bold text-midnight">Gateway Error</h2>
          <p className="text-xs sm:text-sm text-midnight/60 leading-relaxed">{error || "Could not retrieve booking transaction."}</p>
        </div>
        <Link href="/" className="inline-block bg-midnight hover:bg-midnight-light text-pearl font-bold text-xs px-6 py-3.5 rounded-xl transition-all shadow-sm cursor-pointer">
          Go back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto my-12 px-4">
      {/* Sandbox Banner */}
      <div className="bg-midnight border border-midnight-light text-pearl text-[10px] font-bold uppercase tracking-wider py-3 px-4 rounded-t-2xl text-center flex items-center justify-center gap-1.5 shadow-sm">
        <Lock className="w-3.5 h-3.5 text-pearl" />
        <span>Escrow Reservation Sandbox (Simulated Payment Checkout)</span>
      </div>

      <div className="bg-white border-x border-b border-beige/45 rounded-b-2xl shadow-sm overflow-hidden relative">
        {/* Processing/Success Overlay */}
        {paymentStep > 0 && (
          <div className="absolute inset-0 z-50 bg-white/95 flex flex-col items-center justify-center space-y-4 p-6 text-center">
            {paymentStep === 1 ? (
              <>
                <Loader2 className="animate-spin w-12 h-12 text-midnight/80" />
                <h3 className="text-lg font-bold text-midnight font-sans">Verifying Transaction...</h3>
                <p className="text-xs text-midnight/60 max-w-xs leading-relaxed">
                  Connecting to bank secure nodes. Please do not close this window or hit back.
                </p>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-16 h-16 text-midnight animate-bounce" />
                <h3 className="text-xl font-sans font-bold text-midnight">Payment Successful</h3>
                <p className="text-xs text-midnight/60">
                  Allocating your bed in {booking.room.pg.name}. Redirecting back to dashboard...
                </p>
              </>
            )}
          </div>
        )}

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Header */}
          <div className="flex justify-between items-center border-b border-beige/25 pb-4">
            <div>
              <span className="text-[10px] text-midnight/55 uppercase font-bold tracking-widest block">Checkout</span>
              <h2 className="text-lg font-bold text-midnight font-sans">CampusNest Gateway</h2>
            </div>
            <div className="text-right">
              <span className="text-[9px] text-midnight/50 uppercase font-bold tracking-wider block">Escrow amount</span>
              <span className="text-xl font-black text-midnight">₹{booking.amountPaid}</span>
            </div>
          </div>

          {/* Booking Summary */}
          <div className="bg-beige/10 border border-beige/40 rounded-xl p-5 space-y-3 font-sans">
            <h4 className="font-bold text-xs text-midnight uppercase tracking-wider">Booking Summary</h4>
            <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-xs">
              <div>
                <span className="text-midnight/50 block text-[10px] font-bold uppercase tracking-wide">Hostel/PG</span>
                <p className="font-bold text-midnight leading-tight">{booking.room.pg.name}</p>
              </div>
              <div>
                <span className="text-midnight/50 block text-[10px] font-bold uppercase tracking-wide">Category</span>
                <p className="font-bold text-midnight leading-tight">{booking.room.sharingType} Sharing</p>
              </div>
              <div>
                <span className="text-midnight/50 block text-[10px] font-bold uppercase tracking-wide">Student Guest</span>
                <p className="font-bold text-midnight leading-tight">{booking.studentName}</p>
              </div>
              <div>
                <span className="text-midnight/50 block text-[10px] font-bold uppercase tracking-wide">Check-in Date</span>
                <p className="font-bold text-midnight leading-tight">{new Date(booking.checkInDate).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="space-y-3 font-sans">
            <label className="block text-[10px] font-bold text-midnight/70 uppercase tracking-wider">Select Payment Method</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod("upi_app")}
                className={`py-3 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  paymentMethod === "upi_app" 
                    ? "border-midnight bg-midnight text-pearl" 
                    : "border-beige/40 bg-white text-midnight hover:bg-beige/10"
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>UPI App</span>
              </button>
              
              <button
                type="button"
                onClick={() => setPaymentMethod("qr")}
                className={`py-3 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  paymentMethod === "qr" 
                    ? "border-midnight bg-midnight text-pearl" 
                    : "border-beige/40 bg-white text-midnight hover:bg-beige/10"
                }`}
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>QR Code</span>
              </button>
              
              <button
                type="button"
                onClick={() => setPaymentMethod("cards")}
                className={`py-3 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  paymentMethod === "cards" 
                    ? "border-midnight bg-midnight text-pearl" 
                    : "border-beige/40 bg-white text-midnight hover:bg-beige/10"
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Card</span>
              </button>
            </div>
          </div>

          {/* Payment Details Panel */}
          <div className="border border-beige/40 rounded-xl p-5 min-h-[140px] flex flex-col justify-center bg-beige/5 font-sans">
            {paymentMethod === "upi_app" && (
              <div className="space-y-4 text-center">
                <p className="text-xs text-midnight/60 font-semibold">Simulate Mobile App Redirection:</p>
                <div className="flex gap-4 justify-center">
                  <button
                    onClick={handleMockPayment}
                    className="flex flex-col items-center justify-center p-3 border border-beige/40 rounded-xl hover:border-midnight/40 w-24 hover:bg-white transition-colors cursor-pointer bg-white"
                  >
                    <Smartphone className="w-5 h-5 text-midnight/80" />
                    <span className="text-[10px] font-bold text-midnight mt-1.5">PhonePe</span>
                  </button>
                  
                  <button
                    onClick={handleMockPayment}
                    className="flex flex-col items-center justify-center p-3 border border-beige/40 rounded-xl hover:border-midnight/40 w-24 hover:bg-white transition-colors cursor-pointer bg-white"
                  >
                    <Smartphone className="w-5 h-5 text-midnight/80" />
                    <span className="text-[10px] font-bold text-midnight mt-1.5">Google Pay</span>
                  </button>

                  <button
                    onClick={handleMockPayment}
                    className="flex flex-col items-center justify-center p-3 border border-beige/40 rounded-xl hover:border-midnight/40 w-24 hover:bg-white transition-colors cursor-pointer bg-white"
                  >
                    <Smartphone className="w-5 h-5 text-midnight/80" />
                    <span className="text-[10px] font-bold text-midnight mt-1.5">Paytm</span>
                  </button>
                </div>
              </div>
            )}

            {paymentMethod === "qr" && (
              <div className="flex flex-col sm:flex-row items-center gap-6 justify-center">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(
                    `upi://pay?pa=saiprasad@okaxis&pn=CampusNest&am=${booking.amountPaid}&cu=INR`
                  )}`}
                  alt="Simulated QR Code"
                  className="w-28 h-28 border border-beige/35 p-1 rounded-lg bg-white"
                />
                <div className="space-y-3 text-center sm:text-left max-w-xs">
                  <h4 className="font-bold text-xs text-midnight uppercase tracking-wider">UPI Qr Checkout</h4>
                  <p className="text-[11px] text-midnight/60 leading-normal">
                    This QR represents the ₹{booking.amountPaid} escrow deposit. Scan this code on your mobile app or click the button below to mock payment success.
                  </p>
                  <button
                    onClick={handleMockPayment}
                    className="bg-midnight hover:bg-midnight-light text-pearl font-bold text-[10px] py-2 px-4 rounded-lg shadow-xs cursor-pointer transition-colors uppercase tracking-wider"
                  >
                    Simulate Payment Successful
                  </button>
                </div>
              </div>
            )}

            {paymentMethod === "cards" && (
              <div className="space-y-4">
                <p className="text-[10px] text-midnight/55 font-bold uppercase tracking-wide text-center">Card details (Sandbox simulation mode)</p>
                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Card Number"
                    maxLength={16}
                    defaultValue="4321987654320987"
                    className="col-span-3 border border-beige/40 bg-white p-3 rounded-xl text-xs text-midnight focus:outline-none focus:ring-1 focus:ring-midnight font-semibold"
                  />
                  <input
                    type="text"
                    placeholder="MM/YY"
                    maxLength={5}
                    defaultValue="12/29"
                    className="border border-beige/40 bg-white p-3 rounded-xl text-xs text-midnight focus:outline-none focus:ring-1 focus:ring-midnight font-semibold text-center"
                  />
                  <input
                    type="password"
                    placeholder="CVV"
                    maxLength={3}
                    defaultValue="999"
                    className="border border-beige/40 bg-white p-3 rounded-xl text-xs text-midnight focus:outline-none focus:ring-1 focus:ring-midnight font-semibold text-center"
                  />
                  <button
                    onClick={handleMockPayment}
                    className="bg-midnight hover:bg-midnight-light text-pearl font-bold text-xs py-3 rounded-xl transition-all cursor-pointer shadow-xs text-center uppercase tracking-wider"
                  >
                    Pay ₹{booking.amountPaid}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Secure indicator */}
          <div className="flex justify-between items-center text-[10px] text-midnight/50 border-t border-beige/25 pt-4 font-sans">
            <span className="flex items-center gap-1">
              <Lock className="w-3 h-3" />
              <span>128-bit SSL Secure checkout</span>
            </span>
            <span>Powered by CampusNest Payments</span>
          </div>
        </div>

      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <div className="min-h-screen bg-pearl py-6">
      <Suspense fallback={
        <div className="flex flex-col items-center justify-center py-32 space-y-4 bg-pearl">
          <Loader2 className="animate-spin w-8 h-8 text-midnight/60" />
          <p className="text-xs text-midnight/60 font-semibold tracking-wide">Loading secure gateway...</p>
        </div>
      }>
        <CheckoutContent />
      </Suspense>
    </div>
  );
}
