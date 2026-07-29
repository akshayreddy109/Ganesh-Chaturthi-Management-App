import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './Splash.css';

const Splash = () => {
  const navigate = useNavigate();
  const [stage, setStage] = useState(0);
  const particleRef = useRef([]);

  useEffect(() => {
    const t1 = setTimeout(() => setStage(1), 800);
    const t2 = setTimeout(() => setStage(2), 1800);
    const t3 = setTimeout(() => setStage(3), 2800);
    const t4 = setTimeout(() => setStage(4), 4000);
    const t5 = setTimeout(() => navigate('/dashboard'), 7800);

    return () => { [t1, t2, t3, t4, t5].forEach(clearTimeout); };
  }, [navigate]);

  const particles = Array.from({ length: 24 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    delay: `${Math.random() * 6}s`,
    duration: `${3 + Math.random() * 5}s`,
  }));

  const petals = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    delay: `${Math.random() * 6}s`,
    duration: `${4 + Math.random() * 6}s`,
  }));

  return (
    <div className={`splash-container stage-${stage}`}>

      {/* Background */}
      <div className="splash-bg" />

      {/* Golden ambient overlay */}
      <div className="golden-overlay" />

      {/* Glow rings */}
      <div className="glow-ring glow-ring-1" />
      <div className="glow-ring glow-ring-2" />
      <div className="glow-ring glow-ring-3" />

      {/* Rotating Mandala rings */}
      <div className="mandala-outer">
        <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="100" cy="100" r="95" stroke="#D4AF37" strokeWidth="0.6" strokeDasharray="4 3" opacity="0.5" />
          <circle cx="100" cy="100" r="85" stroke="#D4AF37" strokeWidth="0.4" strokeDasharray="2 4" opacity="0.3" />
          {[0,45,90,135,180,225,270,315].map((angle) => (
            <g key={angle} transform={`rotate(${angle} 100 100)`}>
              <path d="M100 5 L103 30 L100 40 L97 30 Z" fill="#D4AF37" opacity="0.6" />
            </g>
          ))}
          {[0,30,60,90,120,150,180,210,240,270,300,330].map((angle) => (
            <circle key={angle}
              cx={100 + 90 * Math.cos((angle - 90) * Math.PI / 180)}
              cy={100 + 90 * Math.sin((angle - 90) * Math.PI / 180)}
              r="2" fill="#D4AF37" opacity="0.5"
            />
          ))}
        </svg>
      </div>

      <div className="mandala-inner">
        <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="100" cy="100" r="90" stroke="#D4AF37" strokeWidth="0.5" strokeDasharray="3 5" opacity="0.4" />
          {[0,60,120,180,240,300].map((angle) => (
            <g key={angle} transform={`rotate(${angle} 100 100)`}>
              <path d="M100 10 L104 90 L100 110 L96 90 Z" fill="none" stroke="#D4AF37" strokeWidth="0.5" opacity="0.5" />
            </g>
          ))}
        </svg>
      </div>

      {/* Floating Particles */}
      <div className="particles-container">
        {particles.map(p => (
          <div key={`pt-${p.id}`} className="particle" style={{ left: p.left, animationDelay: p.delay, animationDuration: p.duration }} />
        ))}
        {petals.map(p => (
          <div key={`pl-${p.id}`} className="petal" style={{ left: p.left, animationDelay: p.delay, animationDuration: p.duration }} />
        ))}
      </div>

      {/* Center Content */}
      <div className="center-content">
        {/* Om Symbol */}
        <div className="om-symbol">ॐ</div>

        {/* Logo */}
        <div className="logo-container">
          <div className="logo-halo" />
          <div className="logo-ring" />
          <div className="logo-ring-inner" />
          <div className="logo-image-wrapper">
            <img
              src="/logo.png"
              alt="Sri Vighneswara Logo"
              className="logo-img"
              onError={(e) => {
                e.target.onerror = null;
                e.target.style.display = 'none';
              }}
            />
          </div>
        </div>

        {/* Text */}
        <div className="text-container">
          <h1 className="telugu-title">శ్రీ విఘ్నేశ్వర<br />ఉత్సవ కమిటీ</h1>
          <p className="english-subtitle">Sri Vighneswara Utsava Committee</p>
        </div>

        {/* Loading dots */}
        <div className="loading-dots">
          <div className="dot" />
          <div className="dot" />
          <div className="dot" />
        </div>
      </div>
    </div>
  );
};

export default Splash;
