import { useNavigate } from "react-router-dom";
import { useState } from "react";
import events from "../data/events";
import "./home.css";

const FALLBACK_IMAGE =
  "https://via.placeholder.com/300x450/111111/FFC107?text=No+Image";

const FALLBACK_BACKDROP =
  "https://images.unsplash.com/photo-1524985069026-dd778a71c7b4";

function EventImage({ src, alt }) {
  const [imgSrc, setImgSrc] = useState(src);
  return (
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      onError={() => setImgSrc(FALLBACK_IMAGE)}
    />
  );
}

export default function Home() {
  const navigate = useNavigate();

  const [view, setView] = useState(
    localStorage.getItem("loggedIn") ? "home" : "login"
  );

  const heroEvent =
    events.find((e) => e.tag === "FEATURED") ||
    events[Math.floor(Math.random() * events.length)];

  const tickets = JSON.parse(localStorage.getItem("payments")) || [];

  const handleLogin = () => {
    setTimeout(() => {
      localStorage.setItem("loggedIn", "true");
      setView("home");
    }, 500);
  };

  return (
    <div className="app-bg">
      {/* LOGIN */}
      {view === "login" && (
        <div className="login-wrap">
          <div className="login-glow" />
          <div className="login-card">
            <h2 className="login-logo">🎟️ TiketEvent</h2>
            <p className="login-sub">Masuk & pesan tiket event favoritmu</p>

            <div className="input-group">
              <input type="text" required />
              <label>Username</label>
            </div>

            <div className="input-group">
              <input type="password" required />
              <label>Password</label>
            </div>

            <button className="login-btn" onClick={handleLogin}>
              LOGIN
            </button>

            <p className="login-footer">Demo app • No real auth</p>
          </div>
        </div>
      )}

      {/* NAVBAR */}
      {view !== "login" && (
        <nav className="navbar-glass">
          <h4 className="logo">🎟️ TiketEvent</h4>
          <div className="nav-links">
            <span
              className={`nav-link ${view === "home" ? "active" : ""}`}
              onClick={() => setView("home")}
            >
              Home
            </span>
            <span
              className={`nav-link ${view === "ticket" ? "active" : ""}`}
              onClick={() => setView("ticket")}
            >
              Tiket
            </span>
            <span
              className="nav-link logout"
              onClick={() => {
                localStorage.removeItem("loggedIn");
                setView("login");
              }}
            >
              Logout
            </span>
          </div>
        </nav>
      )}

      {/* HOME */}
      {view === "home" && (
        <>
          {/* HERO */}
          <section
            className="hero-section"
            style={{
              backgroundImage: `url(${
                heroEvent.backdrop || FALLBACK_BACKDROP
              })`,
            }}
          >
            <div className="hero-overlay" />
            <div className="hero-content">
              <span className="hero-badge">🔥 FEATURED EVENT</span>
              <h1>{heroEvent.title}</h1>
              <p>{heroEvent.category}</p>
              <button
                className="hero-btn"
                onClick={() => navigate(`/detail/${heroEvent.id}`)}
              >
                🎟️ Beli Tiket
              </button>
            </div>
          </section>

          {/* EVENT LIST */}
          <section className="section">
            <h5 className="section-title">🎫 Pilih Event</h5>
            <div className="movie-scroll-wrapper">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="movie-card"
                  onClick={() => navigate(`/detail/${event.id}`)}
                >
                  {event.tag && (
                    <span className="movie-badge">{event.tag}</span>
                  )}

                  <EventImage src={event.poster} alt={event.title} />

                  <div className="movie-info">
                    <h6>{event.title}</h6>
                    <small>{event.venue}</small>
                    <button className="buy-btn">BELI TIKET</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {/* TICKET */}
      {view === "ticket" && (
        <section className="section">
          <h5 className="section-title">🎫 Tiket Aktif</h5>

          {tickets.length === 0 ? (
            <p className="ticket-empty">Belum ada tiket dibeli</p>
          ) : (
            <div className="ticket-grid">
              {tickets.map((t) => {
                const event = events.find(
                  (e) => String(e.id) === String(t.eventId)
                );

                const isMovie = t.type === "movie";

                return (
                  <div className="ticket-card" key={t.id}>
                    <img
                      className="ticket-poster"
                      src={event?.poster || FALLBACK_IMAGE}
                      alt={t.title}
                    />

                    <div className="ticket-info">
                      <h4>{t.title}</h4>

                      <div className="ticket-meta">
                        <span>⏰ {t.time}</span>

                        {isMovie ? (
                          <span>💺 {t.seats.join(", ")}</span>
                        ) : (
                          <>
                            <span>
                              🎟️ {t.qty} tiket
                            </span>
                            <span
                              className={
                                t.ticketType === "vip"
                                  ? "badge-vip"
                                  : "badge-regular"
                              }
                            >
                              {t.ticketLabel || "Tiket Reguler"}
                            </span>
                          </>
                        )}
                      </div>

                      <div className="ticket-footer">
                        <strong>
                          Rp {t.total.toLocaleString("id-ID")}
                        </strong>
                        <span className="ticket-status">AKTIF</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* FOOTER */}
      {view !== "login" && (
        <footer className="footer">
          <div className="footer-top">
            <h4>🎟️ TiketEvent</h4>
            <p>Semua event dalam satu platform</p>
          </div>
          <div className="footer-bottom">
            <span>© 2025 TiketEvent</span>
            <span>Made with ❤️</span>
          </div>
        </footer>
      )}
    </div>
  );
}
