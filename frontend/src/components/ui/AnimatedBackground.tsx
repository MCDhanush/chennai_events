import React from 'react';

/**
 * Lightweight CSS-only animated background.
 * No canvas, no requestAnimationFrame — zero JS overhead.
 */
const AnimatedBackground: React.FC<{ className?: string; particleCount?: number }> = ({
  className = '',
}) => {
  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {/* Radial gradient blobs — pure CSS animation */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full opacity-20"
        style={{ background: 'radial-gradient(ellipse, rgba(37,99,235,0.6) 0%, transparent 70%)', animation: 'blobDrift1 12s ease-in-out infinite', filter: 'blur(60px)' }} />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full opacity-15"
        style={{ background: 'radial-gradient(ellipse, rgba(56,189,248,0.5) 0%, transparent 70%)', animation: 'blobDrift2 16s ease-in-out infinite', filter: 'blur(80px)' }} />
      <div className="absolute top-1/2 left-0 w-[400px] h-[400px] rounded-full opacity-10"
        style={{ background: 'radial-gradient(ellipse, rgba(245,158,11,0.4) 0%, transparent 70%)', animation: 'blobDrift3 20s ease-in-out infinite', filter: 'blur(80px)' }} />

      <style>{`
        @keyframes blobDrift1 {
          0%, 100% { transform: translateX(-50%) translateY(0);   }
          50%       { transform: translateX(-45%) translateY(40px); }
        }
        @keyframes blobDrift2 {
          0%, 100% { transform: translate(0, 0);     }
          50%       { transform: translate(-40px, -30px); }
        }
        @keyframes blobDrift3 {
          0%, 100% { transform: translate(0, -50%);      }
          50%       { transform: translate(30px, -45%); }
        }
      `}</style>
    </div>
  );
};

export default AnimatedBackground;
