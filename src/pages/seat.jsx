import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import events from "../data/events";
import "./seat.css";

export default function Seat() {
  const navigate = useNavigate();
  const { state } = useLocation();

  if (!state) {
    return <div className="seat-bg center">Data tidak ditemukan</div>;
  }

  const { eventId, time } = state;
  const event = events.find((e) => e.id === eventId);

  /* ================= VALIDASI ================= */
  useEffect(() => {
    if (!event || event.type !== "movie" || !time) {
      navigate("/", { replace: true });
    }
  }, [event, time, navigate]);

  if (!event) {
    return <div className="seat-bg center">Event tidak ditemukan</div>;
  }

  /* ================= SEAT CONFIG ================= */
  const rows = ["A", "B", "C", "D", "E", "F", "G", "H"];
  const cols = 20;

  const [soldSeats, setSoldSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);

  /* ================= RANDOM SOLD PER JAM ================= */
  useEffect(() => {
    const allSeats = [];
    rows.forEach((row) => {
      for (let i = 1; i <= cols; i++) {
        allSeats.push(`${row}${i}`);
      }
    });

    const randomCount = Math.floor(Math.random() * 20) + 10;
    const shuffled = [...allSeats].sort(() => 0.5 - Math.random());

    setSoldSeats(shuffled.slice(0, randomCount));
    setSelectedSeats([]);
  }, [time]);

  /* ================= ACTION ================= */
  const toggleSeat = (seat) => {
    if (soldSeats.includes(seat)) return;

    setSelectedSeats((prev) =>
      prev.includes(seat)
        ? prev.filter((s) => s !== seat)
        : [...prev, seat]
    );
  };

  const seatPrice = Number(event.price);
  const totalPrice = selectedSeats.length * seatPrice;

  /* ================= RENDER ================= */
  return (
    <div className="seat-bg">
      <header className="seat-header">
        <button onClick={() => navigate(-1)}>←</button>
        <h3>Pilih Kursi</h3>
      </header>

      <section className="seat-movie">
        <img src={event.poster} alt={event.title} />
        <div>
          <h4>{event.title}</h4>
          <small>
            {time} • {event.venue}
          </small>
        </div>
      </section>

      <div className="screen-wrap">
        <div className="screen">SCREEN</div>
      </div>

      <div className="seat-scroll">
        <div className="seat-area">
          {rows.map((row) => (
            <div className="seat-row" key={row}>
              <span className="row-label">{row}</span>

              {Array.from({ length: cols }).map((_, i) => {
                const seatNumber = i + 1;
                const seat = `${row}${seatNumber}`;

                if (seatNumber === 7 || seatNumber === 15) {
                  return (
                    <div
                      key={`${row}-aisle-${seatNumber}`}
                      className="aisle"
                    />
                  );
                }

                return (
                  <button
                    key={seat}
                    className={
                      "seat " +
                      (soldSeats.includes(seat) ? "sold " : "") +
                      (selectedSeats.includes(seat) ? "active" : "")
                    }
                    disabled={soldSeats.includes(seat)}
                    onClick={() => toggleSeat(seat)}
                  >
                    {seat}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="legend">
        <span><i className="dot available" /> Tersedia</span>
        <span><i className="dot active" /> Dipilih</span>
        <span><i className="dot sold" /> Terisi</span>
      </div>

      <div className="seat-bottom">
        <div>
          <small>Kursi</small>
          <strong>{selectedSeats.join(", ") || "-"}</strong>
        </div>

        <div>
          <small>Total</small>
          <strong>Rp {totalPrice.toLocaleString("id-ID")}</strong>
        </div>

        <button
          className="btn-next"
          disabled={!selectedSeats.length}
          onClick={() =>
            navigate("/payment", {
              state: {
                eventId: event.id,
                title: event.title,
                poster: event.poster,
                time,
                seats: selectedSeats,
                total: totalPrice,
              },
            })
          }
        >
          LANJUT BAYAR
        </button>
      </div>
    </div>
  );
}
