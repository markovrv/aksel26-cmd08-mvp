import { useState, useEffect, useRef, useCallback } from "react";
import { useGameStore } from "../stores/gameStore";

export default function ExtinguishMinigame({ onClose }) {
  const extinguishFire = useGameStore((s) => s.extinguishFire);
  const [firePos, setFirePos] = useState({ x: 55, y: 35 });
  const fireVelRef = useRef({ x: 0.5, y: 0.4 });
  const [progress, setProgress] = useState(0);
  const [nozzleAngle, setNozzleAngle] = useState(-30);
  const [isSpraying, setIsSpraying] = useState(false);
  const [won, setWon] = useState(false);
  const progressRef = useRef(0);
  const containerRef = useRef(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const isSprayingRef = useRef(false);
  const wonRef = useRef(false);

  // Track mouse position
  useEffect(() => {
    const handleMouseMove = (e) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };

      // Update nozzle angle (point toward mouse from bottom-left origin)
      const originX = window.innerWidth * 0.08;
      const originY = window.innerHeight * 0.78;
      const dx = e.clientX - originX;
      const dy = originY - e.clientY;
      setNozzleAngle(Math.atan2(dy, dx) * (180 / Math.PI));
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Random direction change for fire
  useEffect(() => {
    const changeInterval = setInterval(() => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.6 + Math.random() * 0.8;
      fireVelRef.current = {
        x: Math.cos(angle) * speed,
        y: Math.sin(angle) * speed,
      };
    }, 800);

    return () => clearInterval(changeInterval);
  }, []);

  // Fire movement
  useEffect(() => {
    const interval = setInterval(() => {
      setFirePos((prev) => {
        const vel = fireVelRef.current;
        let nx = prev.x + vel.x;
        let ny = prev.y + vel.y;

        if (nx < 38 || nx > 72) {
          fireVelRef.current.x = -vel.x;
          nx = Math.max(38, Math.min(72, nx));
        }
        if (ny < 20 || ny > 58) {
          fireVelRef.current.y = -vel.y;
          ny = Math.max(20, Math.min(58, ny));
        }

        return { x: nx, y: ny };
      });
    }, 25);

    return () => clearInterval(interval);
  }, []);

  // Progress tracking loop
  useEffect(() => {
    const checkHit = () => {
      if (!isSprayingRef.current || wonRef.current) return;

      const container = containerRef.current;
      if (!container) return;

      const fireEl = container.querySelector(".fire-sprite");
      if (!fireEl) return;

      const fireRect = fireEl.getBoundingClientRect();
      const fireCx = fireRect.left + fireRect.width / 2;
      const fireCy = fireRect.top + fireRect.height / 2;

      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      const dist = Math.sqrt((mx - fireCx) ** 2 + (my - fireCy) ** 2);
      const hitRadius = 60;

      if (dist < hitRadius) {
        progressRef.current += 0.018;
        setProgress(Math.min(progressRef.current * 20, 100));
        if (progressRef.current >= 1) {
          wonRef.current = true;
          setWon(true);
          extinguishFire();
          setTimeout(() => onClose(), 1500);
        }
      } else {
        // Fast decay when fire escapes the crosshair
        progressRef.current = Math.max(0, progressRef.current - 0.04);
        setProgress(Math.max(0, progressRef.current * 20));
      }
    };

    const interval = setInterval(checkHit, 16);
    return () => clearInterval(interval);
  }, [extinguishFire, onClose]);

  const handleMouseDown = useCallback(() => {
    if (won) return;
    isSprayingRef.current = true;
    setIsSpraying(true);
  }, [won]);

  const handleMouseUp = useCallback(() => {
    isSprayingRef.current = false;
    setIsSpraying(false);
  }, []);

  // Reset on unmount
  useEffect(() => {
    return () => {
      isSprayingRef.current = false;
    };
  }, []);

  const smokeDeath = useGameStore((s) => s.smokeDeath);

  // Auto-close minigame if player dies from smoke
  useEffect(() => {
    if (smokeDeath) {
      onClose();
    }
  }, [smokeDeath, onClose]);

  const smokeTimeLeft = useGameStore((s) => s.smokeTimeLeft);

  return (
    <div
      ref={containerRef}
      className="minigame-scene"
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
    >
      {/* Smoke death timer */}
      <div className="mg-smoke-timer">
        <span className="mg-smoke-icon">💨</span>
        <span className="mg-smoke-text">{Math.ceil(smokeTimeLeft)}с</span>
        <div className="mg-smoke-bar">
          <div
            className="mg-smoke-fill"
            style={{ width: `${(smokeTimeLeft / 60) * 100}%` }}
          />
        </div>
      </div>

      {/* Workshop background */}
      <div className="minigame-workshop">
        <div className="mg-wall-left" />
        <div className="mg-wall-back">
          {/* Ceiling lights */}
          <div className="mg-ceiling-light" style={{ left: "25%" }} />
          <div className="mg-ceiling-light" style={{ left: "50%" }} />
          <div className="mg-ceiling-light" style={{ left: "75%" }} />
        </div>
        <div className="mg-floor">
          <div className="mg-floor-line" />
        </div>

        {/* Lathe machine */}
        <div className="mg-lathe">
          <div className="mg-lathe-body" />
          <div className="mg-lathe-bed" />
          {/* Fire on the machine */}
          <div
            className="fire-sprite"
            style={{ left: `${firePos.x}%`, top: `${firePos.y}%` }}
          >
            <span className="fire-emoji">🔥</span>
          </div>
        </div>

        {/* Exit sign */}
        <div className="mg-exit-sign">ВЫХОД →</div>
      </div>

      {/* Fire extinguisher (fixed bottom left) */}
      <div className="mg-extinguisher">
        <div className="mg-ext-body" />
        <div
          className="mg-ext-nozzle"
          style={{ transform: `rotate(${nozzleAngle}deg)` }}
        />
        {isSpraying && !won && (
          <div
            className="mg-spray"
            style={{
              transform: `rotate(${nozzleAngle}deg)`,
              width: `${Math.min(
                350,
                Math.sqrt(mouseRef.current.x ** 2 + (window.innerHeight - mouseRef.current.y) ** 2) * 0.4
              )}px`,
            }}
          />
        )}
      </div>

      {/* Instructions */}
      <div className="mg-instructions">
        {won ? (
          <div className="mg-won">🔥 ПОЖАР ПОТУШЕН!</div>
        ) : (
          <>
            <h2>ТУШЕНИЕ ПОЖАРА</h2>
            <p>Зажмите левую кнопку мыши и направьте струю на очаг возгорания</p>
            <p className="mg-hint">Удерживайте 5 секунд для тушения</p>
          </>
        )}
      </div>

      {/* Progress bar */}
      <div className="mg-progress-bar">
        <div
          className="mg-progress-fill"
          style={{ width: `${progress}%` }}
        />
        <span className="mg-progress-text">
          {won ? "ПОТУШЕНО" : `${Math.round(progress)}%`}
        </span>
      </div>

      {/* Cancel button */}
      <button className="mg-cancel-btn" onClick={onClose}>
        ✕ Отмена
      </button>
    </div>
  );
}