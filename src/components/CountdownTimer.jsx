import { useState, useEffect } from "react";
import "../css/CountdownTimer.css";

export default function CountdownTimer({ targetDate, title = "COUNTDOWN TIMER" }) {
  const parseTargetDate = (input) => {
    if (!input) return null;
    if (input instanceof Date && !isNaN(input.getTime())) return input.getTime();
    if (typeof input === "number") return input;

    if (typeof input === "string") {
      const clean = input.trim();
      const parts = clean.split("-");
      if (parts.length === 3) {
        const y = parseInt(parts[0], 10);
        const m = parseInt(parts[1], 10) - 1;
        const d = parseInt(parts[2], 10);
        if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
          // Release day at midnight (00:00:00) in user's local time
          return new Date(y, m, d, 0, 0, 0).getTime();
        }
      }
      const parsed = new Date(clean).getTime();
      if (!isNaN(parsed)) return parsed;
    }
    return null;
  };

  const calculateTimeLeft = (dateInput) => {
    const targetMs = parseTargetDate(dateInput);

    if (!targetMs) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false, isTBD: true };
    }

    const now = Date.now();
    const diff = targetMs - now;

    if (diff <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true, isTBD: false };
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    return { days, hours, minutes, seconds, isPast: false, isTBD: false };
  };

  const [timeLeft, setTimeLeft] = useState(() => calculateTimeLeft(targetDate));

  useEffect(() => {
    // Recalculate immediately whenever targetDate updates
    setTimeLeft(calculateTimeLeft(targetDate));

    const interval = setInterval(() => {
      setTimeLeft(calculateTimeLeft(targetDate));
    }, 1000);

    return () => clearInterval(interval);
  }, [targetDate]);

  const renderFlapUnit = (value, label, isTBD = false) => {
    if (isTBD) {
      return (
        <div className="countdown-unit">
          <div className="countdown-card-pair">
            <div className="countdown-card">
              <span className="countdown-digit">-</span>
              <div className="countdown-split-line" />
              <div className="countdown-hinge left" />
              <div className="countdown-hinge right" />
            </div>
            <div className="countdown-card">
              <span className="countdown-digit">-</span>
              <div className="countdown-split-line" />
              <div className="countdown-hinge left" />
              <div className="countdown-hinge right" />
            </div>
          </div>
          <span className="countdown-label">{label}</span>
        </div>
      );
    }

    const strVal = String(Math.max(0, value)).padStart(2, "0");
    const digits = strVal.split("");

    return (
      <div className="countdown-unit">
        <div className="countdown-card-pair">
          {digits.map((digit, idx) => (
            <div key={idx} className="countdown-card">
              <span className="countdown-digit">{digit}</span>
              <div className="countdown-split-line" />
              <div className="countdown-hinge left" />
              <div className="countdown-hinge right" />
            </div>
          ))}
        </div>
        <span className="countdown-label">{label}</span>
      </div>
    );
  };

  return (
    <div className="countdown-container">
      <div className="countdown-header-title">{title}</div>
      <div className="countdown-board">
        {renderFlapUnit(timeLeft.days, "DAYS", timeLeft.isTBD)}
        <div className="countdown-separator">:</div>
        {renderFlapUnit(timeLeft.hours, "HOURS", timeLeft.isTBD)}
        <div className="countdown-separator">:</div>
        {renderFlapUnit(timeLeft.minutes, "MINUTE", timeLeft.isTBD)}
        <div className="countdown-separator">:</div>
        {renderFlapUnit(timeLeft.seconds, "SECONDS", timeLeft.isTBD)}
      </div>
      {timeLeft.isTBD && (
        <div className="countdown-tbd-note">Official premiere date to be announced</div>
      )}
    </div>
  );
}
