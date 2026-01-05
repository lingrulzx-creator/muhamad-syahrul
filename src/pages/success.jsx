import { useLocation, useNavigate } from "react-router-dom";
import events from "../data/events";
import "./success.css";

export default function Success() {
  const navigate = useNavigate();
  const { state } = useLocation();

  if (!state) {
    return (
      <div className="success-bg center">
        <h3>Data tiket tidak ditemukan</h3>
        <button onClick={() => navigate("/")}>Kembali</button>
      </div>
    );
  }

  /* ============ DETECT TYPE ============ */
  const isMovie = state.type === "movie";

  /* ============ GET EVENT ============ */
  const event = events.find((e) => e.id === state.eventId);

  if (!event) {
    return (
      <div className="success-bg center">
        <h3>Event tidak ditemukan</h3>
        <button onClick={() => navigate("/")}>Kembali</button>
      </div>
    );
  }

  /* ============ NORMALIZE DATA ============ */
  const title = state.title || event.title;
  const poster = state.poster || event.poster;
  const time = state.time || event.date || "-";

  // 🎬 MOVIE
  const seats = isMovie ? state.seats || [] : [];
  const qty = isMovie ? seats.length : state.qty || 1;

  // 🎟️ NON MOVIE (REGULER / VIP)
  const ticketType = state.ticketType || "regular";
  const ticketLabel = state.ticketLabel || "Tiket Reguler";
  const ticketPrice = state.ticketPrice || event.price;

  const total = state.total;
  const method = state.method;

  return (
    <div className="success-bg">
      {/* HEADER */}
      <div className="success-header">
        <div className="success-icon">✓</div>
        <h2>Pembayaran Berhasil</h2>
        <p>Tiket digital kamu siap digunakan</p>
      </div>

      {/* TICKET */}
      <div className="ticket-wrapper">
        {/* LEFT */}
        <div className="ticket-left">
          <img src={poster} alt={title} />
        </div>

        {/* RIGHT */}
        <div className="ticket-right">
          <h3 className="movie-title">{title}</h3>

          {/* META */}
          {isMovie ? (
            <p className="movie-meta">
              {event.genre} • {event.duration}
            </p>
          ) : (
            <p className="movie-meta">
              {event.type.toUpperCase()} • {event.venue}
            </p>
          )}

          {/* INFO */}
          <div className="ticket-info">
            {isMovie ? (
              <>
                <div>
                  <span>Jam</span>
                  <strong>{time}</strong>
                </div>
                <div>
                  <span>Kursi</span>
                  <strong>{seats.join(", ")}</strong>
                </div>
              </>
            ) : (
              <>
                <div>
                  <span>Waktu</span>
                  <strong>{time}</strong>
                </div>

                <div>
                  <span>Jenis Tiket</span>
                  <strong
                    className={
                      ticketType === "vip" ? "badge-vip" : "badge-regular"
                    }
                  >
                    {ticketLabel}
                  </strong>
                </div>

                <div>
                  <span>Harga</span>
                  <strong>
                    Rp {ticketPrice.toLocaleString("id-ID")}
                  </strong>
                </div>

                <div>
                  <span>Jumlah</span>
                  <strong>{qty}</strong>
                </div>

                <div>
                  <span>Lokasi</span>
                  <strong>{event.venue}</strong>
                </div>
              </>
            )}

            <div>
              <span>Metode</span>
              <strong>
                {method === "ewallet"
                  ? "E-Wallet"
                  : "Bayar di Kasir"}
              </strong>
            </div>

            <div>
              <span>Total</span>
              <strong>
                Rp {total.toLocaleString("id-ID")}
              </strong>
            </div>
          </div>

          {/* QR → MOVIE ONLY */}
          {isMovie && (
            <div className="ticket-qr">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=TICKET-${event.id}-${time}-${seats.join("")}`}
                alt="QR Ticket"
              />
              <p>Scan di pintu studio</p>
            </div>
          )}

          {/* NOTE → NON MOVIE */}
          {!isMovie && (
            <div className="ticket-note">
              <p>🎫 Tunjukkan tiket ini saat registrasi event</p>
              <p>🕒 Harap datang 30 menit sebelum acara</p>
            </div>
          )}
        </div>

        {/* PERFORATION */}
        <div className="ticket-cut" />
      </div>

      <button className="btn-home" onClick={() => navigate("/")}>
        KEMBALI KE HOME
      </button>
    </div>
  );
}
