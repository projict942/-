"use client";

export default function AnimatedLogo() {
  return (
    <div className="logo-mark" aria-label="esslam.dev logo">
      <span className="mark letter" aria-hidden="true">E</span>
      <style jsx>{`
        .logo-mark {
          position: relative;
          width: 44px;
          height: 44px;
          border-radius: 12px;
          background: #0a0a0a;
          border: 1px solid #27272a;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          flex-shrink: 0;
        }
        .mark {
          position: absolute;
          color: #d4d4d8;
          font-weight: 700;
          animation: show-letter 3s ease-in-out infinite;
        }
        .letter {
          font-family: var(--font-sans, system-ui, sans-serif);
          font-size: 22px;
          line-height: 1;
          letter-spacing: -0.06em;
        }
        @keyframes show-letter {
          0%, 100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
          25% {
            opacity: 0.9;
            transform: scale(1.07) translateY(-1px);
          }
          50% {
            opacity: 0.82;
            transform: scale(0.98) translateY(0);
          }
          75% {
            opacity: 0.94;
            transform: scale(1.04) translateY(-1px);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .mark {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
