import React from 'react';

const LoadingScreen = () => (
  <>
    <style>{`
      .ls-wrap {
        position: fixed; inset: 0;
        display: flex; flex-direction: column;
        align-items: center; justify-content: center;
        background: linear-gradient(135deg, #f0fdf4 0%, #ffffff 100%);
        z-index: 9999;
        gap: 24px;
        font-family: 'Inter', 'Segoe UI', sans-serif;
      }
      .dark .ls-wrap {
        background: linear-gradient(135deg, #111827 0%, #1f2937 100%);
      }

      .ls-logo {
        width: 64px; height: 64px; border-radius: 16px;
        background: linear-gradient(135deg, #16a34a, #22c55e);
        display: flex; align-items: center; justify-content: center;
        font-size: 1.8rem;
        box-shadow: 0 12px 32px rgba(34,197,94,.35), 0 0 1px rgba(34,197,94,.5);
        animation: ls-bounce 0.9s ease-in-out infinite alternate;
      }

      .ls-name {
        font-size: 1.25rem; font-weight: 800;
        color: #16a34a; letter-spacing: -0.5px;
      }
      .dark .ls-name { color: #22c55e; }

      .ls-text {
        font-size: 0.95rem; font-weight: 500;
        color: #6b7280; letter-spacing: 0.5px;
      }
      .dark .ls-text { color: #9ca3af; }

      .ls-bar-track {
        width: 180px; height: 5px;
        background: #dcfce7; border-radius: 99px; overflow: hidden;
      }
      .dark .ls-bar-track { background: #065f46; }

      .ls-bar-fill {
        height: 100%; width: 40%;
        background: linear-gradient(90deg, #16a34a, #22c55e);
        border-radius: 99px;
        animation: ls-slide 1.2s ease-in-out infinite;
        box-shadow: 0 0 12px rgba(34,197,94,.4);
      }

      @keyframes ls-bounce {
        from { transform: translateY(0); }
        to   { transform: translateY(-10px); }
      }

      @keyframes ls-slide {
        0%   { transform: translateX(-100%); }
        100% { transform: translateX(300%); }
      }
    `}</style>

    <div className="ls-wrap" role="status" aria-label="Loading Inventra">
      <div className="ls-logo">📦</div>
      <span className="ls-name">Inventra</span>
      <div className="ls-bar-track">
        <div className="ls-bar-fill" />
      </div>
    </div>
  </>
);

export default LoadingScreen;
