import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import events from "../data/events";
import "./payment.css";

/* ===============================
   SIMPAN TRANSAKSI
================================ */
function addPayment(data) {
  const existing = JSON.parse(localStorage.getItem("payments")) || [];
  localStorage.setItem("payments", JSON.stringify([...existing, data]));
}

export default function Payment() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [method, setMethod] = useState("ewallet");
  const [countdown, setCountdown] = useState(7);

  if (!state) {
    return (
      <div className="payment-bg center">
        Data pembayaran tidak ditemukan
      </div>
    );
  }

  /* ===============================
     DETECT TYPE
  =============================== */
  const isMovie = Array.isArray(state.seats);

  /* ===============================
     GET EVENT
  =============================== */
  const item = events.find((e) => e.id === state.eventId);

  if (!item) {
    return (
      <div className="payment-bg center">
        <h3>Data event tidak ditemukan</h3>
        <button onClick={() => navigate("/")}>Kembali</button>
      </div>
    );
  }

  /* ===============================
     NORMALIZE DATA
  =============================== */
  const title = state.title || item.title;
  const poster = state.poster || item.poster;
  const time = state.time || "-";

  // 🎬 MOVIE
  const seats = isMovie ? state.seats : [];
  const qty = isMovie ? seats.length : state.qty || 1;

  // 🎟️ NON MOVIE (FIX REGULER / VIP)
  const ticketType = state.ticketType || "regular";
  const ticketLabel = state.ticketLabel || "Tiket Reguler";
  const ticketPrice = state.ticketPrice || item.price;

  const promo = state.promo || null;
  const total = state.total || ticketPrice * qty;

  /* ===============================
     AUTO PAYMENT SIMULATION
  =============================== */
  useEffect(() => {
    if (countdown <= 0) {
      addPayment({
        id: Date.now(),
        eventId: item.id,
        type: item.type,
        title,
        time,

        // 🔥 DATA TIKET
        ticketType,
        ticketLabel,
        ticketPrice,
        qty,

        seats,
        promo,
        total,
        method,
        date: new Date().toISOString(),
      });

      navigate("/success", {
        state: {
          eventId: item.id,
          type: item.type,
          title,
          poster,
          time,

          ticketType,
          ticketLabel,
          ticketPrice,
          qty,

          seats,
          promo,
          total,
          method,
        },
      });
      return;
    }

    const timer = setTimeout(() => {
      setCountdown((c) => c - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown, navigate]);

  return (
    <div className="payment-bg">
      {/* HEADER */}
      <header className="payment-header">
        <button onClick={() => navigate(-1)}>←</button>
        <div>
          <h3>Pembayaran</h3>
          <small>Selesaikan transaksi kamu</small>
        </div>
      </header>

      {/* INFO */}
      <section className="payment-card">
        <img src={poster} alt={title} />
        <div className="payment-info">
          <h4>{title}</h4>
          <p>{time}</p>

          {isMovie ? (
            <p>
              Kursi: <strong>{seats.join(", ")}</strong>
            </p>
          ) : (
            <>
              <p>
                Jenis Tiket:{" "}
                <strong className={ticketType === "vip" ? "vip" : ""}>
                  {ticketLabel}
                </strong>
              </p>
              <p>
                Harga:{" "}
                <strong>
                  Rp {ticketPrice.toLocaleString("id-ID")}
                </strong>
              </p>
              <p>
                Jumlah: <strong>{qty}</strong>
              </p>
            </>
          )}
        </div>
      </section>

      {/* TOTAL */}
      <section className="payment-total">
        <span>Total Bayar</span>
        <strong>
          Rp {total.toLocaleString("id-ID")}
        </strong>
      </section>

      {/* METHOD */}
      <section className="payment-method">
        <h5>Metode Pembayaran</h5>

        <div className="method-tabs">
          <button
            className={method === "ewallet" ? "active" : ""}
            onClick={() => setMethod("ewallet")}
          >
            💳 E-Wallet
          </button>
          <button
            className={method === "offline" ? "active" : ""}
            onClick={() => setMethod("offline")}
          >
            🏧 Bayar di Kasir
          </button>
        </div>

        <div className="qr-box">
          <p>
            {method === "ewallet"
              ? "Scan QR menggunakan DANA / OVO / GoPay"
              : "Tunjukkan QR ini ke kasir"}
          </p>

          <img
            className="qr-img"
            src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=PAY-${item.id}-${time}-${ticketType}`}
            alt="QR Payment"
            onError={(e) => {
              e.target.src =
                "https://via.placeholder.com/240x240/111111/FFC107?text=QR+CODE";
            }}
          />

          <small>Menunggu pembayaran... ({countdown}s)</small>
        </div>
      </section>
    </div>
  );
}
