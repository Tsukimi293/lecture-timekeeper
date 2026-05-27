import { useState, useEffect } from 'react';
import './CurrentTime.css';

export default function CurrentTime() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');

  return (
    <div className="current-time" id="current-time-display">
      <span className="current-time-hm">
        {hours}
        <span className="current-time-colon">:</span>
        {minutes}
      </span>
      <span className="current-time-sec">{seconds}</span>
    </div>
  );
}
