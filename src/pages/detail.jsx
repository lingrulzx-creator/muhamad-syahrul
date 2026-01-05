import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import events from "../data/events";
import "./detail.css";

const FALLBACK_IMAGE =
  "https://via.placeholder.com/300x450/111/FFC107?text=No+Image";

const PROMOS = [
  { type: "percent", value: 10, label: "diskon 10%" },
  { type: "percent", value: 15, label: "diskon 15%" },
  { type: "flat", value: 20000, label: "potongan 20rb" },
];

export default function Detail() {
  const navigate = useNavigate();
  const { id } = useParams();

  const event = events.find((e) => e.id === Number(id));
  const isFilm = event?.type === "movie";

  /* ================= STATE ================= */
  const [ticketType, setTicketType] = useState("regular");
  const [qty, setQty] = useState(1);
  const [promo, setPromo] = useState(null);

  // 🔥 non-movie langsung punya waktu default
  const [selectedTime, setSelectedTime] = useState(
    !isFilm ? event?.time?.[0] || "-" : null
  );

  if (!event) {
    return (
      <div className="detail-bg center">
        <p>event tidak ditemukan</p>
      </div>
    );
  }

  /* ================= TIKET CONFIG (NON MOVIE) ================= */
  const ticketConfig = {
    regular: {
      label: "Tiket Reguler",
      price: event.price,
    },
    vip: {
      label: "Tiket VIP",
      price: event.price + 50000,
      stock: 10,
    },
  };

  const availableTickets = isFilm
    ? { regular: ticketConfig.regular }
    : ticketConfig;

  const currentTicket = availableTickets[ticketType];

  /* ================= PROMO LOGIC ================= */
  useEffect(() => {
    if (isFilm) return;

    if (qty >= 3 && !promo) {
      const randomPromo =
        PROMOS[Math.floor(Math.random() * PROMOS.length)];
      setPromo(randomPromo);
    }

    if (qty < 3 && promo) {
      setPromo(null);
    }
  }, [qty, isFilm, promo]);

  /* ================= TOTAL ================= */
  const subtotal = currentTicket.price * qty;

  const discount = promo
    ? promo.type === "percent"
      ? (subtotal * promo.value) / 100
      : promo.value
    : 0;

  const total = Math.max(subtotal - discount, 0);

  /* ================= ACTION ================= */
  const handleBuy = () => {
    navigate("/payment", {
      state: {
        eventId: event.id,
        type: event.type,
        title: event.title,
        poster: event.poster,
        venue: event.venue,

        // 🔥 DATA PENTING
        time: selectedTime,
        ticketType,                 // regular / vip
        ticketLabel: currentTicket.label,
        ticketPrice: currentTicket.price,
        qty,

        promo,
        total,
      },
    });
  };

  const handleToSeat = () => {
    navigate("/seat", {
      state: {
        eventId: event.id,
        title: event.title,
        poster: event.poster,
        time: selectedTime,
      },
    });
  };

  /* ================= RENDER ================= */
  return (
    <div className="detail-bg">
      {/* HERO */}
      <section
        className="detail-hero"
        style={{
          backgroundImage: `url(${event.backdrop || event.poster})`,
        }}
      >
        <div className="detail-overlay" />
        <button className="back-btn" onClick={() => navigate(-1)}>
          ←
        </button>

        <div className="hero-info">
          <h1>{event.title}</h1>
          <span>{event.venue}</span>
        </div>
      </section>

      {/* CONTENT */}
      <section className="detail-content">
        <div className="detail-grid">
          {/* LEFT */}
          <aside className="detail-left">
            <img
              src={event.poster}
              alt={event.title}
              className="poster"
              onError={(e) => (e.target.src = FALLBACK_IMAGE)}
            />

            <div className="meta-box">
              <div>
                <small>jenis event</small>
                <p>{event.type}</p>
              </div>
              <div>
                <small>lokasi</small>
                <p>{event.venue}</p>
              </div>
            </div>
          </aside>

          {/* RIGHT */}
          <main className="detail-right">
            {/* ================= MOVIE ================= */}
            {isFilm && (
              <>
                <h4>pilih jadwal</h4>
                <div className="showtime-grid">
                  {(event.showtimes || event.time || []).map((time) => (
                    <button
                      key={time}
                      className={selectedTime === time ? "active" : ""}
                      onClick={() => setSelectedTime(time)}
                    >
                      {time}
                    </button>
                  ))}
                </div>

                <button
                  className="buy-btn full"
                  disabled={!selectedTime}
                  onClick={handleToSeat}
                >
                  pilih kursi
                </button>
              </>
            )}

            {/* ================= NON MOVIE ================= */}
            {!isFilm && (
              <>
                {/* WAKTU */}
                {event.time && (
                  <>
                    <h4>pilih waktu</h4>
                    <div className="showtime-grid">
                      {event.time.map((time) => (
                        <button
                          key={time}
                          className={selectedTime === time ? "active" : ""}
                          onClick={() => setSelectedTime(time)}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                  </>
                )}

                {/* JENIS TIKET */}
                <h4>jenis tiket</h4>
                <div className="ticket-type">
                  {Object.entries(availableTickets).map(([key, t]) => (
                    <button
                      key={key}
                      className={ticketType === key ? "active" : ""}
                      disabled={t.stock === 0}
                      onClick={() => {
                        setTicketType(key);
                        setQty(1);
                        setPromo(null);
                      }}
                    >
                      <strong>{t.label}</strong>
                      <span>
                        Rp {t.price.toLocaleString("id-ID")}
                      </span>
                      {t.stock && <small>sisa {t.stock} tiket</small>}
                    </button>
                  ))}
                </div>

                {/* JUMLAH */}
                <div className="ticket-qty-section">
                  <h4>jumlah tiket</h4>
                  <div className="qty-card">
                    <div className="qty-label">
                      <strong>{currentTicket.label}</strong>
                      <small>berlaku untuk 1 orang</small>
                    </div>

                    <div className="qty-control">
                      <button onClick={() => setQty((q) => Math.max(1, q - 1))}>
                        −
                      </button>
                      <span>{qty}</span>
                      <button
                        onClick={() =>
                          setQty((q) =>
                            currentTicket.stock
                              ? Math.min(currentTicket.stock, q + 1)
                              : q + 1
                          )
                        }
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {/* PROMO */}
                {promo && (
                  <div className="promo-box">
                    🎉 <strong>promo aktif</strong>
                    <br />
                    <small>{promo.label} (min. 3 tiket)</small>
                  </div>
                )}

                {!promo && qty < 3 && (
                  <div className="promo-hint">
                    beli <strong>{3 - qty}</strong> tiket lagi buat dapet promo
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </section>

      {/* BOTTOM BAR */}
      {!isFilm && (
        <div className="bottom-bar">
          <div>
            <small>total bayar</small>
            <strong>Rp {total.toLocaleString("id-ID")}</strong>
          </div>

          <button
            className="buy-btn"
            disabled={!selectedTime}
            onClick={handleBuy}
          >
            beli tiket
          </button>
        </div>
      )}
    </div>
  );
}
