import React, { useState, useRef, useEffect } from "react";
import "./App.css";

export default function App() {
  const heroSlides = [
    "https://plus.unsplash.com/premium_photo-1661811677567-6f14477aa1fa?q=80&w=1176&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1486754735734-325b5831c3ad?q=80&w=1170&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1332&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1495107334309-fcf20504a5ab?q=80&w=1170&auto=format&fit=crop",
    "https://plus.unsplash.com/premium_photo-1664123873245-bd178d77ca19?q=80&w=1170&auto=format&fit=crop",
  ];

  const [heroIndex, setHeroIndex] = useState(0);
  const [isRevealing, setIsRevealing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  // Hero auto-transition
  useEffect(() => {
    setProgress(0);
    const duration = 5000; // 5s for full progress
    const fps = 60; // ~60 updates per second
    const step = 100 / (duration / (1000 / fps)); // percentage per tick

    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100 && !isRevealing) {
          setIsRevealing(true);
          return 0;
        }
        return p + step;
      });
    }, 1000 / fps);

    return () => clearInterval(interval);
  }, [heroSlides.length, isRevealing]);

  // ---------------- Carousel ----------------
  const slides = [
    {
      src: "https://plus.unsplash.com/premium_photo-1664527305901-a3c8bec62850?q=80&w=1170&auto=format&fit=crop",
      title: "Organic Vegetables",
      location: "Fresh from local farms",
    },
    {
      src: "https://plus.unsplash.com/premium_photo-1681965616064-07c4441b384e?q=80&w=1170&auto=format&fit=crop",
      title: "Greenhouse Farming",
      location: "Dubai, United Arab Emirates",
    },
    {
      src: "https://plus.unsplash.com/premium_photo-1678344170545-c3edef92a16e?q=80&w=2071&auto=format&fit=crop",
      title: "Premium Dates",
      location: "Ras Al Khaimah",
    },
    {
      src: "https://images.unsplash.com/photo-1536657464919-892534f60d6e?q=80&w=1174&auto=format&fit=crop",
      title: "Exotic Fruits",
      location: "Sharjah Markets",
    },
    {
      src: "https://images.unsplash.com/photo-1621459555843-9a77f1d03fae?q=80&w=687&auto=format&fit=crop",
      title: "Farm-to-Table",
      location: "Sustainable Practices",
    },
  ];

  const n = slides.length;
  const middle = Math.floor(n / 2);
  const [current, setCurrent] = useState(0);
  const [wrapPreStyles, setWrapPreStyles] = useState({});
  const startX = useRef(null);
  const activePointerId = useRef(null);
  const containerRef = useRef(null);

  const X_SPREAD = 300;
  const Y_DROP = 100;
  const ROT_Z = -8;
  const ROT_Y = -16;
  const SCALE_STEP = 0.12;
  const TRANSITION =
    "transform 680ms cubic-bezier(.2,.9,.2,1), opacity 520ms ease";

  const normalizedOffset = (index, cur) =>
    ((index - cur + n + middle) % n) - middle;

  const styleForOffset = (offset) => {
    const tx = offset * X_SPREAD;
    const ty = Math.abs(offset) * Y_DROP;
    const scale = Math.max(1 - Math.abs(offset) * SCALE_STEP, 0.32);
    const rotZ = offset * ROT_Z;
    const rotY = offset * ROT_Y;
    const opacity = scale < 0.34 ? 0 : 1;
    return {
      transform: `translateX(${tx}px) translateY(${ty}px) rotate(${rotZ}deg) rotateY(${rotY}deg) scale(${scale})`,
      zIndex: 100 - Math.abs(Math.round(offset)),
      opacity,
      willChange: "transform, opacity",
    };
  };

  const goNext = () => {
    const old = current;
    const next = (old + 1) % n;
    const newPre = {};
    for (let i = 0; i < n; i++) {
      const prevNorm = normalizedOffset(i, old);
      const nextNorm = normalizedOffset(i, next);
      if (Math.abs(nextNorm - prevNorm) > middle) {
        const preOffset = middle + 1;
        newPre[i] = { ...styleForOffset(preOffset), transition: "none" };
      }
    }
    setWrapPreStyles(newPre);
    setCurrent(next);
    requestAnimationFrame(() => setWrapPreStyles({}));
  };

  const goPrev = () => {
    const old = current;
    const prevIdx = (old - 1 + n) % n;
    const newPre = {};
    for (let i = 0; i < n; i++) {
      const prevNorm = normalizedOffset(i, old);
      const nextNorm = normalizedOffset(i, prevIdx);
      if (Math.abs(nextNorm - prevNorm) > middle) {
        const preOffset = -(middle + 1);
        newPre[i] = { ...styleForOffset(preOffset), transition: "none" };
      }
    }
    setWrapPreStyles(newPre);
    setCurrent(prevIdx);
    requestAnimationFrame(() => setWrapPreStyles({}));
  };

  const onPointerDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    startX.current = e.clientX;
    activePointerId.current = e.pointerId;
    try {
      containerRef.current?.setPointerCapture(e.pointerId);
    } catch {}
  };

  const onPointerUp = (e) => {
    if (activePointerId.current !== e.pointerId) return cleanupPointer(e);
    if (startX.current == null) return cleanupPointer(e);
    const diff = e.clientX - startX.current;
    const TH = 80;
    if (diff > TH) goPrev();
    else if (diff < -TH) goNext();
    cleanupPointer(e);
  };

  const onPointerCancel = (e) => cleanupPointer(e);

  const cleanupPointer = (e) => {
    try {
      if (activePointerId.current) {
        containerRef.current?.releasePointerCapture(activePointerId.current);
      }
    } catch {}
    startX.current = null;
    activePointerId.current = null;
  };

  return (
    <div className="app">
      {/* Navbar */}
      <nav className="navbar">
        <h1 className="logo">TenTwenty Farms</h1>

        {/* Desktop menu */}
        <ul className="menu">
          <li>About</li>
          <li>News</li>
          <li>Services</li>
          <li>Our Team</li>
          <li>Make Enquiry</li>
        </ul>

        {/* Contact + Mobile toggle */}
        <div className="nav-actions">
          <button className="contact-btn">Contact us →</button>
          <button
            className="hamburger"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <ul className="mobile-menu">
            <li>About</li>
            <li>News</li>
            <li>Services</li>
            <li>Our Team</li>
            <li>Make Enquiry</li>
            <button className="contact-btn">Contact us →</button>
          </ul>
        )}
      </nav>

      {/* Hero Section */}
      <div className="hero">
        {/* Current hero stays visible */}
        <img
          src={heroSlides[heroIndex]}
          className="hero-img current"
          alt="hero"
        />

        {/* Next hero animates on top */}
        {isRevealing && (
          <img
            src={heroSlides[(heroIndex + 1) % heroSlides.length]}
            alt="next-hero"
            className="hero-img next animate-reveal"
            onAnimationEnd={() => {
              setHeroIndex((prev) => (prev + 1) % heroSlides.length);
              setIsRevealing(false);
            }}
          />
        )}

        {/* Overlay content */}
        <div className="hero-content">
          <p className="welcome">Welcome To TenTwenty Farms</p>
          <h1 className="hero-title">
            From Our Farms <br /> To Your Hands
          </h1>

          {/* Progress counter */}
          <div className="hero-progress">
            <div className="progress-preview">
              <div className="progress-preview">
  <img
    src={heroSlides[(heroIndex + 1) % heroSlides.length]}
    alt="mini-next-hero"
    className={`preview-img ${isRevealing ? "animate-reveal" : ""}`}
  />
  <svg> ... </svg>
  <span className="preview-text">Next</span>
</div>

              <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                <rect
                  x="2"
                  y="2"
                  width="96"
                  height="96"
                  fill="none"
                  stroke="white"
                  strokeWidth="4"
                  strokeDasharray="384"
                  strokeDashoffset={384 - (progress / 100) * 384}
                  className="progress-rect"
                />
              </svg>
              {/* 🔥 Next text animates with hero */}
              <span
  className={`preview-text ${isRevealing ? "animate-reveal" : ""}`}
>
  Next
</span>
            </div>

            <p className="counter">{String(heroIndex + 1).padStart(2, "0")}</p>
            <span className="progress-line"></span>
            <p className="counter">
              {String(heroSlides.length).padStart(2, "0")}
            </p>
          </div>
        </div>
      </div>

      {/* Quality Products Section */}
      <section className="products">
        <h2>Quality Products</h2>
        <p className="products-desc">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
          eiusmod tempor incididunt ut labore et dolore magna aliqua.
        </p>

        {/* Carousel */}
        <div
          ref={containerRef}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
          className="carousel"
          style={{ perspective: 1200 }}
        >
          {slides.map((slide, idx) => {
            const slotOffset = normalizedOffset(idx, current);
            const pre = wrapPreStyles[idx];
            const normalStyle = {
              ...styleForOffset(slotOffset),
              transition: TRANSITION,
            };
            const finalStyle = pre ? { ...pre } : normalStyle;

            return (
              <div
                key={idx}
                className="carousel-card"
                style={finalStyle}
              >
                <img
                  src={slide.src}
                  alt={slide.title}
                  draggable={false}
                  className="carousel-img"
                />
              </div>
            );
          })}
        </div>

        <div className="carousel-hint">← Drag left or right to see more</div>

        {/* Animated text */}
        <div className="carousel-text">
          <div key={slides[current].title} className="carousel-caption">
            <h3>{slides[current].title}</h3>
            <p>{slides[current].location}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
