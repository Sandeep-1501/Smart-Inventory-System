import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

/* ─────────────────────────────────────────────────────────────
   Inventra Landing Page  –  React component
   Route: /landing
   Smart CTA logic (handleCTA):
     Not logged in  → /login
     role = admin   → /admin
     role = user    → / (user dashboard)
   ───────────────────────────────────────────────────────────── */

const LandingPage = () => {
  const navigate = useNavigate();
  const observerRef = useRef(null);
  const dashboardPreviewImage = new URL('/photo1.png', import.meta.url).href;

  /* ── Smart CTA: check login state before navigating ── */
  const handleCTA = () => {
    try {
      const raw = localStorage.getItem('sg_session');
      if (!raw) { navigate('/login'); return; }
      const session = JSON.parse(raw);
      if (!session?.token) { navigate('/login'); return; }
      navigate(session.role === 'admin' ? '/admin' : '/');
    } catch {
      navigate('/login');
    }
  };

  /* ── Log In button: always go to /login ── */
  const goLogin = () => navigate('/login');

  const [contactForm, setContactForm] = useState({ name:'', email:'', subject:'General Inquiry', message:'' });
  const [contactSent, setContactSent] = useState(false);
  const [contactSending, setContactSending] = useState(false);

  const handleContactChange = (e) =>
    setContactForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContactSending(true);
    setTimeout(() => { setContactSending(false); setContactSent(true); }, 1200);
  };

  /* Intersection observer for scroll-in cards */
  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.style.opacity = '1';
            e.target.style.transform = 'translateY(0)';
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll('.lp-animate').forEach((el) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(24px)';
      el.style.transition = 'opacity .55s ease, transform .55s ease';
      observerRef.current.observe(el);
    });

    /* Navbar scroll shadow */
    const handleScroll = () => {
      const nav = document.getElementById('lp-nav');
      if (nav) {
        nav.style.boxShadow =
          window.scrollY > 10
            ? '0 2px 20px rgba(0,0,0,.10)'
            : '0 1px 3px rgba(0,0,0,.06)';
      }
    };
    window.addEventListener('scroll', handleScroll);

    return () => {
      if (observerRef.current) observerRef.current.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const features = [
    {
      id: 'feature-inventory',
      icon: '📦',
      title: 'Live Inventory Tracking',
      desc: `Monitor stock levels across all product categories in real time. Get instant visibility into what's running low or overstocked.`,
    },
    {
      id: 'feature-sales',
      icon: '💳',
      title: 'Sales & Billing',
      desc: 'Record sales instantly with auto stock deduction. Generate itemised bills and track daily revenue without the spreadsheet headaches.',
    },
    {
      id: 'feature-alerts',
      icon: '🔔',
      title: 'Smart Expiry Alerts',
      desc: 'Never lose money to expired goods again. Receive proactive alerts for items nearing their expiry date — days in advance.',
    },
    {
      id: 'feature-reports',
      icon: '📊',
      title: 'Reports & Analytics',
      desc: 'Understand what sells and what sits. Visualise revenue trends, top products, and category-level performance at a glance.',
    },
    {
      id: 'feature-roles',
      icon: '🔐',
      title: 'Role-Based Access',
      desc: 'Separate admin and staff views with secure login. Control exactly what each team member can see and do.',
    },
  ];

  return (
    <>
      <style>{`
        /* ── Reset ── */
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --green: #22c55e;
          --green-dark: #16a34a;
          --green-light: #dcfce7;
          --green-mid: #4ade80;
          --text: #0f172a;
          --text-muted: #64748b;
          --border: #e2e8f0;
          --bg: #ffffff;
          --bg-soft: #f8fafc;
          --radius: 14px;
          --shadow-sm: 0 1px 3px rgba(0,0,0,.06),0 1px 2px rgba(0,0,0,.04);
          --shadow-md: 0 4px 16px rgba(0,0,0,.08);
          --shadow-lg: 0 12px 40px rgba(0,0,0,.10);
        }

        .lp-root {
          font-family: 'Inter', 'Segoe UI', sans-serif;
          background: var(--bg);
          color: var(--text);
          line-height: 1.6;
          -webkit-font-smoothing: antialiased;
        }

        /* ── NAVBAR ── */
        .lp-nav {
          position: sticky; top: 0; z-index: 100;
          display: flex; align-items: center; justify-content: space-between;
          padding: 0 5%; height: 68px;
          background: rgba(255,255,255,.88);
          backdrop-filter: blur(14px);
          border-bottom: 1px solid var(--border);
          box-shadow: var(--shadow-sm);
          transition: box-shadow .25s;
        }

        .lp-logo {
          display: flex; align-items: center; gap: 10px;
          font-weight: 700; font-size: 1.15rem; color: var(--text);
          cursor: pointer; text-decoration: none;
        }

        .lp-logo-icon {
          width: 36px; height: 36px; border-radius: 10px;
          background: linear-gradient(135deg, var(--green), var(--green-dark));
          display: flex; align-items: center; justify-content: center;
          font-size: 1.1rem;
          box-shadow: 0 4px 12px rgba(34,197,94,.35);
        }

        .lp-nav-links {
          display: flex; align-items: center; gap: 32px; list-style: none;
        }

        .lp-nav-links a {
          text-decoration: none; color: var(--text-muted);
          font-size: .92rem; font-weight: 500; transition: color .2s; cursor: pointer;
        }
        .lp-nav-links a:hover { color: var(--green-dark); }

        .lp-nav-actions { display: flex; align-items: center; gap: 12px; }

        /* ── BUTTONS ── */
        .lp-btn {
          display: inline-flex; align-items: center; gap: 7px;
          padding: 10px 22px; border-radius: 50px;
          font-family: inherit; font-size: .9rem; font-weight: 600;
          cursor: pointer; border: none; text-decoration: none;
          transition: all .22s ease;
        }
        .lp-btn-ghost { background: transparent; color: var(--text-muted); }
        .lp-btn-ghost:hover { color: var(--text); background: var(--bg-soft); }

        .lp-btn-primary {
          background: linear-gradient(135deg, var(--green), var(--green-dark));
          color: #fff;
          box-shadow: 0 4px 14px rgba(34,197,94,.40);
        }
        .lp-btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(34,197,94,.45); }

        .lp-btn-outline {
          background: transparent; color: var(--green-dark);
          border: 2px solid var(--green);
        }
        .lp-btn-outline:hover { background: var(--green-light); transform: translateY(-2px); }
        .lp-btn-lg { padding: 14px 32px; font-size: 1rem; }

        /* ── HERO ── */
        .lp-hero {
          padding: 90px 5% 60px; text-align: center;
          background: linear-gradient(160deg, #f0fdf4 0%, #ffffff 55%, #f0fdf4 100%);
          position: relative; overflow: hidden;
        }
        .lp-hero::before {
          content: ''; position: absolute; top: -120px; left: 50%; transform: translateX(-50%);
          width: 700px; height: 700px; border-radius: 50%;
          background: radial-gradient(circle, rgba(34,197,94,.12) 0%, transparent 70%);
          pointer-events: none;
        }

        .lp-badge {
          display: inline-flex; align-items: center; gap: 8px;
          background: var(--green-light); color: var(--green-dark);
          border: 1px solid #bbf7d0; padding: 6px 16px; border-radius: 50px;
          font-size: .82rem; font-weight: 600; margin-bottom: 24px;
          animation: lp-fadeDown .5s ease both;
        }
        .lp-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: var(--green); animation: lp-pulse 1.8s infinite;
        }

        @keyframes lp-pulse {
          0%,100% { opacity:1; transform:scale(1); }
          50% { opacity:.6; transform:scale(1.3); }
        }

        .lp-hero h1 {
          font-size: clamp(2.3rem, 5vw, 3.5rem);
          font-weight: 800; line-height: 1.15; max-width: 680px;
          margin: 0 auto 20px; letter-spacing: -1px;
          animation: lp-fadeDown .55s .1s ease both;
        }
        .lp-accent {
          background: linear-gradient(90deg, var(--green-dark), var(--green));
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        }

        .lp-hero-sub {
          font-size: 1.08rem; color: var(--text-muted);
          max-width: 520px; margin: 0 auto 36px;
          animation: lp-fadeDown .6s .2s ease both;
        }

        .lp-hero-ctas {
          display: flex; justify-content: center; align-items: center;
          gap: 14px; flex-wrap: wrap;
          animation: lp-fadeDown .65s .3s ease both;
        }

        .lp-hero-img-wrap {
          margin-top: 60px; position: relative; display: inline-block;
          animation: lp-fadeUp .8s .4s ease both;
        }
        .lp-hero-img-wrap::before {
          content: ''; position: absolute; inset: -2px; border-radius: 22px;
          background: linear-gradient(135deg, var(--green), #86efac, var(--green-dark));
          z-index: -1; filter: blur(18px); opacity: .45;
        }
        .lp-hero-img-wrap img {
          width: 100%; max-width: 980px; border-radius: 18px;
          border: 1px solid var(--border);
          box-shadow: 0 20px 60px rgba(0,0,0,.12); display: block;
        }

        @keyframes lp-fadeDown {
          from { opacity:0; transform:translateY(-18px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes lp-fadeUp {
          from { opacity:0; transform:translateY(28px); }
          to   { opacity:1; transform:translateY(0); }
        }

        /* ── STATS BAR ── */
        .lp-stats {
          padding: 40px 5%; display: flex; justify-content: center;
          flex-wrap: wrap; gap: 0;
          border-top: 1px solid var(--border); border-bottom: 1px solid var(--border);
        }
        .lp-stat {
          display: flex; flex-direction: column; align-items: center;
          padding: 0 40px; border-right: 1px solid var(--border);
        }
        .lp-stat:last-child { border-right: none; }
        .lp-stat strong { font-size: 1.9rem; font-weight: 800; color: var(--green-dark); }
        .lp-stat span { font-size: .85rem; color: var(--text-muted); font-weight: 500; }

        /* ── SECTION COMMON ── */
        .lp-section { padding: 90px 5%; }

        .lp-section-label {
          display: inline-block; font-size: .8rem; font-weight: 700;
          letter-spacing: .08em; text-transform: uppercase;
          color: var(--green-dark); background: var(--green-light);
          padding: 4px 14px; border-radius: 50px; margin-bottom: 16px;
        }
        .lp-section-heading {
          font-size: clamp(1.8rem, 3.5vw, 2.6rem); font-weight: 800;
          line-height: 1.2; letter-spacing: -.5px; margin-bottom: 14px;
        }
        .lp-section-sub {
          font-size: 1.05rem; color: var(--text-muted);
          max-width: 540px; margin-bottom: 56px;
        }

        /* ── FEATURES ── */
        .lp-features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px,1fr));
          gap: 24px;
        }
        .lp-card {
          background: var(--bg); border: 1px solid var(--border);
          border-radius: var(--radius); padding: 32px 28px;
          box-shadow: var(--shadow-sm);
          transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease;
          position: relative; overflow: hidden;
        }
        .lp-card::after {
          content: ''; position: absolute; top:0; left:0; right:0; height:3px;
          background: linear-gradient(90deg, var(--green), var(--green-dark));
          opacity:0; transition: opacity .25s;
        }
        .lp-card:hover { transform:translateY(-6px); box-shadow:var(--shadow-lg); border-color:#bbf7d0; }
        .lp-card:hover::after { opacity:1; }

        .lp-card-icon {
          width:52px; height:52px; border-radius:14px;
          background:var(--green-light); display:flex; align-items:center;
          justify-content:center; font-size:1.5rem; margin-bottom:20px;
          transition: transform .2s;
        }
        .lp-card:hover .lp-card-icon { transform: scale(1.1); }
        .lp-card h3 { font-size:1.08rem; font-weight:700; margin-bottom:10px; }
        .lp-card p { font-size:.92rem; color:var(--text-muted); line-height:1.65; }

        /* ── ABOUT ── */
        .lp-about { background: var(--bg-soft); }
        .lp-about-inner {
          display: grid; grid-template-columns: 1fr 1fr;
          gap: 64px; align-items: center;
        }

        .lp-about-img-wrap { position: relative; }
        .lp-float {
          position: absolute; background: #fff; border: 1px solid var(--border);
          border-radius: 14px; padding: 12px 16px; box-shadow: var(--shadow-md);
          font-size: .82rem; font-weight: 600;
          display: flex; align-items: center; gap: 10px; white-space: nowrap;
        }
        .lp-float.top-left  { top:-18px; left:-18px; }
        .lp-float.bot-right { bottom:-18px; right:-18px; }
        .lp-float-dot { width:10px; height:10px; border-radius:50%; background:var(--green); flex-shrink:0; }

        .lp-about-img-wrap img {
          width:100%; border-radius:18px; border:1px solid var(--border);
          box-shadow: var(--shadow-lg);
        }
        .lp-about-list { list-style:none; display:flex; flex-direction:column; gap:14px; margin-bottom:36px; }
        .lp-about-list li { display:flex; align-items:flex-start; gap:12px; font-size:.95rem; color:var(--text-muted); }
        .lp-check {
          width:22px; height:22px; border-radius:50%; background:var(--green-light);
          display:flex; align-items:center; justify-content:center;
          font-size:.75rem; color:var(--green-dark); flex-shrink:0; margin-top:2px;
        }

        /* ── FOOTER ── */
        .lp-footer { background: #0f172a; color: #94a3b8; padding: 60px 5% 32px; }
        .lp-footer-top {
          display: grid; grid-template-columns: 2fr 1fr 1fr 1fr;
          gap: 48px; margin-bottom: 48px;
        }
        .lp-footer-logo { display:flex; align-items:center; gap:10px; margin-bottom:14px; }
        .lp-footer-logo-icon {
          width:36px; height:36px; border-radius:10px;
          background: linear-gradient(135deg, var(--green), var(--green-dark));
          display:flex; align-items:center; justify-content:center; font-size:1.1rem;
        }
        .lp-footer-logo-text { font-weight:700; font-size:1.1rem; color:#fff; }
        .lp-footer-brand p { font-size:.88rem; line-height:1.7; max-width:260px; }

        .lp-footer-col h4 { color:#fff; font-size:.9rem; font-weight:600; margin-bottom:16px; }
        .lp-footer-col ul { list-style:none; display:flex; flex-direction:column; gap:10px; }
        .lp-footer-col ul a {
          text-decoration:none; color:#94a3b8; font-size:.88rem; transition:color .2s; cursor:pointer;
        }
        .lp-footer-col ul a:hover { color: var(--green-mid); }

        .lp-footer-bottom {
          border-top:1px solid #1e293b; padding-top:28px;
          display:flex; justify-content:space-between; align-items:center;
          flex-wrap:wrap; gap:12px; font-size:.83rem;
        }
        .lp-footer-bottom a { color: var(--green-mid); text-decoration:none; }

        /* ── CONTACT ── */
        .lp-contact { background: var(--bg-soft); }
        .lp-contact-inner { display:grid; grid-template-columns:1fr 1fr; gap:64px; align-items:start; }
        .lp-contact-info { display:flex; flex-direction:column; gap:20px; }
        .lp-contact-card {
          display:flex; align-items:flex-start; gap:16px;
          background:var(--bg); border:1px solid var(--border);
          border-radius:var(--radius); padding:22px 20px;
          box-shadow:var(--shadow-sm); transition:transform .22s, box-shadow .22s;
        }
        .lp-contact-card:hover { transform:translateY(-4px); box-shadow:var(--shadow-md); }
        .lp-contact-icon {
          width:46px; height:46px; border-radius:12px;
          background:var(--green-light); display:flex; align-items:center;
          justify-content:center; font-size:1.3rem; flex-shrink:0;
        }
        .lp-contact-body h4 { font-size:.9rem; font-weight:700; margin-bottom:4px; }
        .lp-contact-body p  { font-size:.88rem; color:var(--text-muted); }
        .lp-contact-body a  { color:var(--green-dark); text-decoration:none; font-weight:600; }
        .lp-contact-body a:hover { text-decoration:underline; }

        .lp-cform { display:flex; flex-direction:column; gap:16px; }
        .lp-form-row { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
        .lp-form-group { display:flex; flex-direction:column; gap:6px; }
        .lp-form-group label { font-size:.82rem; font-weight:600; color:#374151; }
        .lp-form-group input,
        .lp-form-group select,
        .lp-form-group textarea {
          padding:11px 14px; border:1.5px solid var(--border); border-radius:10px;
          font-size:.93rem; font-family:inherit; color:var(--text);
          background:var(--bg); outline:none; resize:none;
          transition:border-color .18s, box-shadow .18s;
        }
        .lp-form-group input:focus,
        .lp-form-group select:focus,
        .lp-form-group textarea:focus {
          border-color:var(--green); box-shadow:0 0 0 3px rgba(34,197,94,.15);
        }
        .lp-form-group textarea { min-height:130px; }
        .lp-btn-submit {
          display:inline-flex; align-items:center; justify-content:center; gap:8px;
          padding:14px 32px; border-radius:50px; border:none; width:100%;
          background:linear-gradient(135deg,var(--green),var(--green-dark));
          color:#fff; font-family:inherit; font-size:1rem; font-weight:700;
          cursor:pointer; box-shadow:0 4px 14px rgba(34,197,94,.40);
          transition:transform .22s, box-shadow .22s;
        }
        .lp-btn-submit:hover { transform:translateY(-2px); box-shadow:0 8px 24px rgba(34,197,94,.45); }
        .lp-btn-submit:disabled { opacity:.7; cursor:not-allowed; transform:none; }
        .lp-form-success {
          text-align:center; padding:24px;
          background:var(--green-light); border:1px solid #bbf7d0;
          border-radius:var(--radius); color:var(--green-dark);
          font-weight:600; font-size:.95rem;
        }

        /* ── RESPONSIVE ── */
        @media (max-width: 900px) {
          .lp-about-inner   { grid-template-columns:1fr; }
          .lp-contact-inner { grid-template-columns:1fr; }
          .lp-footer-top    { grid-template-columns:1fr 1fr; }
          .lp-stat { border-right:none; border-bottom:1px solid var(--border); width:100%; padding:16px 0; }
        }
        @media (max-width: 600px) {
          .lp-nav-links { display:none; }
          .lp-footer-top { grid-template-columns:1fr; }
          .lp-hero h1 { font-size:2rem; }
          .lp-float { display:none; }
          .lp-form-row { grid-template-columns:1fr; }
        }
      `}</style>

      <div className="lp-root">

        {/* ══ NAVBAR ══ */}
        <nav className="lp-nav" id="lp-nav">
          <div
            className="lp-logo"
            id="lp-logo"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <span className="lp-logo-icon">📦</span>
            Inventra
          </div>

          <ul className="lp-nav-links">
            <li><a href="#lp-features" id="lp-nav-features">Features</a></li>
            <li><a href="#lp-about"    id="lp-nav-about">About</a></li>
            <li><a href="#lp-contact"  id="lp-nav-contact">Contact</a></li>

          </ul>

          <div className="lp-nav-actions">
            <button className="lp-btn lp-btn-ghost" id="lp-btn-login" onClick={goLogin}>
              Log In
            </button>
            <button className="lp-btn lp-btn-primary" id="lp-btn-nav-get-started" onClick={handleCTA}>
              Get Started
            </button>
          </div>
        </nav>

        {/* ══ HERO ══ */}
        <section className="lp-hero" id="lp-hero">


          <h1>
            Manage inventory, sales,<br />
            and products <span className="lp-accent">easily.</span>
          </h1>

          <p className="lp-hero-sub">
            Inventra is an intelligent multi-store inventory management platform supporting grocery, pharmacy, and electronics with smart tracking, QR scanning, analytics, and profit/loss management.
          </p>

          <div className="lp-hero-ctas">
            <button
              className="lp-btn lp-btn-primary lp-btn-lg"
              id="lp-btn-get-started"
              onClick={handleCTA}
            >
              🚀 Get Started — Free
            </button>
            <button
              className="lp-btn lp-btn-outline lp-btn-lg"
              id="lp-btn-explore-dashboard"
              onClick={handleCTA}
            >
              Explore Dashboard →
            </button>
          </div>

          <div className="lp-hero-img-wrap">
            <img
              src={dashboardPreviewImage}
              alt="SmartGroc dashboard preview"
              id="lp-hero-img"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          </div>
        </section>

        {/* ══ STATS BAR ══ */}
        <div className="lp-stats" id="lp-stats">
          {[
            { value: '10,000+', label: 'Products Tracked' },
            { value: '99.9%',   label: 'Uptime SLA' },
            { value: '500+',    label: 'Stores Using Inventra' },
            { value: '3× Faster', label: 'Inventory Audits' },
          ].map((s) => (
            <div key={s.label} className="lp-stat lp-animate">
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>

        {/* ══ FEATURES ══ */}
        <section className="lp-section" id="lp-features">
          <span className="lp-section-label">Features</span>
          <h2 className="lp-section-heading">Everything you need,<br />nothing you don&apos;t.</h2>
          <p className="lp-section-sub">
            Inventra is an intelligent multi-store inventory management platform with smart tracking, QR scanning, analytics, and profit/loss management for multiple business types.
          </p>

          <div className="lp-features-grid">
            {features.map((f) => (
              <div key={f.id} id={f.id} className="lp-card lp-animate">
                <div className="lp-card-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ══ ABOUT ══ */}
        <section className="lp-section lp-about" id="lp-about">
          <div className="lp-about-inner">
            <div className="lp-about-img-wrap lp-animate">
              <div className="lp-float top-left">
                <span className="lp-float-dot" />
                Low stock alert — Milk (4 left)
              </div>
              <img
                src={dashboardPreviewImage}
                alt="Inventra analytics view"
                id="lp-about-img"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
              <div className="lp-float bot-right">
                <span style={{ fontSize: '1.1rem' }}>✅</span>
                Sale recorded — ₹1,240
              </div>
            </div>

            <div className="lp-about-content lp-animate">
              <span className="lp-section-label">About Inventra</span>
              <h2 className="lp-section-heading">Built for modern grocery retailers.</h2>
              <p className="lp-section-sub" style={{ marginBottom: '28px' }}>
                Inventra was designed from the ground up for stores that want the power of
                intelligent inventory management with multi-store support, QR scanning, and advanced analytics.
              </p>

              <ul className="lp-about-list">
                {[
                  'Real-time sync across all devices — no refresh needed',
                  'Stripe-powered checkout for seamless payment collection',
                  'MongoDB-backed, cloud-ready, and lightning fast',
                  'Built-in reports and alerts — zero plugins needed',
                ].map((item) => (
                  <li key={item}>
                    <span className="lp-check">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <button
                className="lp-btn lp-btn-primary lp-btn-lg"
                id="lp-btn-about-cta"
                onClick={handleCTA}
              >
                Start for Free →
              </button>
            </div>
          </div>
        </section>

        {/* ══ CONTACT US ══ */}
        <section className="lp-section lp-contact" id="lp-contact">
          <span className="lp-section-label">Contact Us</span>
          <h2 className="lp-section-heading">Get in touch with us.</h2>
          <p className="lp-section-sub">
            Have a question or want to see Inventra in action? We'd love to hear from you.
          </p>

          <div className="lp-contact-inner">

            {/* Info cards */}
            <div className="lp-contact-info lp-animate">
              {[
                { icon:'📧', title:'Email Us',      sub:'Drop us a line anytime.', link:'mailto:support@inventra.com', label:'support@inventra.com' },
                { icon:'📞', title:'Call Us',       sub:'Mon–Fri, 9 AM – 6 PM IST', link:'tel:+911234567890', label:'+91 12345 67890' },
                { icon:'📍', title:'Our Location',  sub:'Inventra Technologies Pvt. Ltd.', extra:'Bengaluru, Karnataka, India' },
              ].map(c => (
                <div className="lp-contact-card" key={c.title}>
                  <div className="lp-contact-icon">{c.icon}</div>
                  <div className="lp-contact-body">
                    <h4>{c.title}</h4>
                    <p>{c.sub}</p>
                    {c.link  && <a href={c.link}>{c.label}</a>}
                    {c.extra && <p>{c.extra}</p>}
                  </div>
                </div>
              ))}
            </div>

            {/* Contact form */}
            <div className="lp-animate">
              {contactSent ? (
                <div className="lp-form-success">
                  ✅ Thanks! We&apos;ll get back to you within 24 hours.
                </div>
              ) : (
                <form className="lp-cform" id="lp-contact-form" onSubmit={handleContactSubmit}>
                  <div className="lp-form-row">
                    <div className="lp-form-group">
                      <label htmlFor="lp-contact-name">Full Name</label>
                      <input id="lp-contact-name" name="name" type="text"
                        placeholder="John Doe" required
                        value={contactForm.name} onChange={handleContactChange} />
                    </div>
                    <div className="lp-form-group">
                      <label htmlFor="lp-contact-email">Email Address</label>
                      <input id="lp-contact-email" name="email" type="email"
                        placeholder="you@example.com" required
                        value={contactForm.email} onChange={handleContactChange} />
                    </div>
                  </div>

                  <div className="lp-form-group">
                    <label htmlFor="lp-contact-subject">Subject</label>
                    <select id="lp-contact-subject" name="subject"
                      value={contactForm.subject} onChange={handleContactChange}>
                      <option>General Inquiry</option>
                      <option>Request a Demo</option>
                      <option>Pricing &amp; Plans</option>
                      <option>Technical Support</option>
                      <option>Partnership</option>
                    </select>
                  </div>

                  <div className="lp-form-group">
                    <label htmlFor="lp-contact-message">Message</label>
                    <textarea id="lp-contact-message" name="message"
                      placeholder="Tell us how we can help you..." required
                      value={contactForm.message} onChange={handleContactChange} />
                  </div>

                  <button type="submit" className="lp-btn-submit" id="lp-btn-contact-submit"
                    disabled={contactSending}>
                    {contactSending ? '⏳ Sending...' : '📩 Send Message'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* ══ FOOTER ══ */}
        <footer className="lp-footer" id="lp-footer">
          <div className="lp-footer-top">
            <div className="lp-footer-brand">
              <div className="lp-footer-logo">
                <span className="lp-footer-logo-icon">📦</span>
                <span className="lp-footer-logo-text">Inventra</span>
              </div>
              <p>The intelligent multi-store inventory management platform for groceries, pharmacy, and electronics.</p>
            </div>

            {[
              {
                heading: 'Product',
                links: [
                  { label: 'Features', to: '#lp-features', type: 'scroll' }
                ],
              },
              {
                heading: 'Company',
                links: [
                  { label: 'About', to: '#lp-about', type: 'scroll' },
                  { label: 'Contact', to: '#lp-contact', type: 'scroll' }
                ],
              },
              {
                heading: 'Resources',
                links: [
                  { label: 'Documentation', to: 'https://github.com/Sahilkumar-12/smart-inventory#readme', type: 'external' },
                  { label: 'Support', to: '/help', type: 'route' }
                ],
              },
            ].map((col) => (
              <div key={col.heading} className="lp-footer-col">
                <h4>{col.heading}</h4>
                <ul>
                  {col.links.map((l) => (
                    <li key={l.label}>
                      {l.type === 'scroll' ? (
                        <a 
                          href={l.to} 
                          onClick={(e) => {
                            e.preventDefault();
                            document.querySelector(l.to)?.scrollIntoView({ behavior: 'smooth' });
                          }}
                        >
                          {l.label}
                        </a>
                      ) : l.type === 'route' ? (
                        <Link to={l.to}>{l.label}</Link>
                      ) : (
                        <a href={l.to} target="_blank" rel="noopener noreferrer">{l.label}</a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="lp-footer-bottom">
            <span>© 2026 Inventra. All rights reserved.</span>
          </div>
        </footer>
      </div>
    </>
  );
};

export default LandingPage;
