import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import { GALLERY_ITEMS } from '../data/solarData';
import type { GalleryItem } from '../types';
import './GallerySection.css';

interface GallerySectionProps {
  onImageClick?: (item: GalleryItem) => void;
}

const AUTO_SCROLL_SPEED = 100; // px/s (matches original ~48s continuous loop pace)
const HOVER_MAX_SPEED = 360; // px/s at gallery edges
const HOVER_DEADZONE = 0.14; // calm center band for easy card clicking

const wrapOffset = (value: number, width: number): number => {
  if (width <= 0) return 0;
  return ((value % width) + width) % width;
};

export const GallerySection: React.FC<GallerySectionProps> = ({ onImageClick }) => {
  const [direction, setDirection] = useState<'forward' | 'reverse'>('forward');
  const [isDraggingUI, setIsDraggingUI] = useState(false);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const firstGroupRef = useRef<HTMLDivElement>(null);

  // Mutable animation state for smooth 60/120fps RAF updates without re-renders
  const offsetRef = useRef(0);
  const loopWidthRef = useRef(0);
  const directionRef = useRef<'forward' | 'reverse'>(direction);

  const isHoveringRef = useRef(false);
  const mouseNormXRef = useRef(0);
  const currentHoverVelRef = useRef(0);

  const isDraggingRef = useRef(false);
  const lastTouchTimeRef = useRef(0);
  const touchPauseUntilRef = useRef(0);
  const touchAxisLockRef = useRef<'horizontal' | 'vertical' | null>(null);

  const dragStartXRef = useRef(0);
  const dragStartYRef = useRef(0);
  const dragLastXRef = useRef(0);
  const dragLastTimeRef = useRef(0);
  const dragMovedDistRef = useRef(0);
  const hasDraggedRef = useRef(false);

  const velocityRef = useRef(0);
  const nudgeRemainingRef = useRef(0);

  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  const applyTransform = useCallback(() => {
    if (!trackRef.current) return;
    const width = loopWidthRef.current;
    const wrapped = width > 0 ? wrapOffset(offsetRef.current, width) : offsetRef.current;
    offsetRef.current = wrapped;
    trackRef.current.style.transform = `translate3d(${-wrapped}px, 0, 0)`;
  }, []);

  // Keep loop period measured across viewport & image layout changes
  useEffect(() => {
    const groupEl = firstGroupRef.current;
    if (!groupEl) return;

    const measure = () => {
      const width = groupEl.getBoundingClientRect().width;
      if (width > 0) {
        loopWidthRef.current = width;
        applyTransform();
      }
    };

    measure();

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(groupEl);
    window.addEventListener('resize', measure);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [applyTransform]);

  // Unified animation loop: drag -> arrow nudge -> swipe momentum -> mouse steering -> auto scroll
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const isLightboxOpen = document.querySelector('.lightbox-backdrop') !== null;

      if (!isDraggingRef.current && !isLightboxOpen && loopWidthRef.current > 0) {
        if (Math.abs(nudgeRemainingRef.current) > 0.5) {
          const step = nudgeRemainingRef.current * Math.min(1, dt * 11);
          offsetRef.current += step;
          nudgeRemainingRef.current -= step;
        } else if (Math.abs(velocityRef.current) > 8) {
          offsetRef.current += velocityRef.current * dt;
          velocityRef.current *= Math.pow(0.04, dt);
          if (Math.abs(velocityRef.current) <= 8) {
            velocityRef.current = 0;
          }
        } else if (isHoveringRef.current && now - lastTouchTimeRef.current > 800) {
          const norm = mouseNormXRef.current;
          let targetVel = 0;
          if (Math.abs(norm) > HOVER_DEADZONE) {
            const intensity = (Math.abs(norm) - HOVER_DEADZONE) / (1 - HOVER_DEADZONE);
            targetVel = Math.sign(norm) * Math.pow(intensity, 1.3) * HOVER_MAX_SPEED;
          }
          currentHoverVelRef.current +=
            (targetVel - currentHoverVelRef.current) * Math.min(1, dt * 8);
          offsetRef.current += currentHoverVelRef.current * dt;
        } else if (now >= touchPauseUntilRef.current) {
          currentHoverVelRef.current = 0;
          const dirSign = directionRef.current === 'forward' ? 1 : -1;
          offsetRef.current += dirSign * AUTO_SCROLL_SPEED * dt;
        }
      }

      applyTransform();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [applyTransform]);

  // Native non-passive touch & wheel listeners for crisp mobile swipe without hurting vertical scroll
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const touch = e.touches[0];
      lastTouchTimeRef.current = performance.now();
      isHoveringRef.current = false;
      touchAxisLockRef.current = null;
      isDraggingRef.current = false;
      dragStartXRef.current = touch.clientX;
      dragStartYRef.current = touch.clientY;
      dragLastXRef.current = touch.clientX;
      dragLastTimeRef.current = performance.now();
      dragMovedDistRef.current = 0;
      hasDraggedRef.current = false;
      velocityRef.current = 0;
      nudgeRemainingRef.current = 0;
      touchPauseUntilRef.current = performance.now() + 2000;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const touch = e.touches[0];
      lastTouchTimeRef.current = performance.now();

      const dxTotal = touch.clientX - dragStartXRef.current;
      const dyTotal = touch.clientY - dragStartYRef.current;

      if (touchAxisLockRef.current === null && (Math.abs(dxTotal) > 6 || Math.abs(dyTotal) > 6)) {
        if (Math.abs(dxTotal) >= Math.abs(dyTotal)) {
          touchAxisLockRef.current = 'horizontal';
          isDraggingRef.current = true;
        } else {
          touchAxisLockRef.current = 'vertical';
        }
      }

      if (touchAxisLockRef.current === 'horizontal') {
        if (e.cancelable) {
          e.preventDefault();
        }
        const now = performance.now();
        const dx = touch.clientX - dragLastXRef.current;
        const dt = Math.max(4, now - dragLastTimeRef.current) / 1000;

        offsetRef.current = wrapOffset(offsetRef.current - dx, loopWidthRef.current);
        applyTransform();

        const instVel = -dx / dt;
        velocityRef.current = velocityRef.current * 0.4 + instVel * 0.6;

        dragLastXRef.current = touch.clientX;
        dragLastTimeRef.current = now;
        dragMovedDistRef.current += Math.abs(dx);
        if (dragMovedDistRef.current > 6) {
          hasDraggedRef.current = true;
        }
      }
    };

    const handleTouchEnd = () => {
      lastTouchTimeRef.current = performance.now();
      const wasHorizontal = touchAxisLockRef.current === 'horizontal';
      isDraggingRef.current = false;
      touchAxisLockRef.current = null;

      if (wasHorizontal) {
        velocityRef.current = Math.max(-1800, Math.min(1800, velocityRef.current));
        touchPauseUntilRef.current = performance.now() + 1400;
      } else {
        velocityRef.current = 0;
        touchPauseUntilRef.current = performance.now() + 900;
      }

      setTimeout(() => {
        hasDraggedRef.current = false;
      }, 150);
    };

    const handleWheel = (e: WheelEvent) => {
      const isHorizontalScroll = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
      if (!isHorizontalScroll) return;

      const delta = Math.abs(e.deltaX) >= Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 1) return;

      if (e.cancelable) {
        e.preventDefault();
      }
      nudgeRemainingRef.current = 0;
      velocityRef.current = 0;
      offsetRef.current = wrapOffset(offsetRef.current + delta, loopWidthRef.current);
      applyTransform();
      touchPauseUntilRef.current = performance.now() + 1000;
    };

    wrapper.addEventListener('touchstart', handleTouchStart, { passive: true });
    wrapper.addEventListener('touchmove', handleTouchMove, { passive: false });
    wrapper.addEventListener('touchend', handleTouchEnd, { passive: true });
    wrapper.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    wrapper.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      wrapper.removeEventListener('touchstart', handleTouchStart);
      wrapper.removeEventListener('touchmove', handleTouchMove);
      wrapper.removeEventListener('touchend', handleTouchEnd);
      wrapper.removeEventListener('touchcancel', handleTouchEnd);
      wrapper.removeEventListener('wheel', handleWheel);
    };
  }, [applyTransform]);

  // Desktop mouse drag handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if (performance.now() - lastTouchTimeRef.current < 800) return;

    isDraggingRef.current = true;
    setIsDraggingUI(true);
    dragStartXRef.current = e.clientX;
    dragLastXRef.current = e.clientX;
    dragLastTimeRef.current = performance.now();
    dragMovedDistRef.current = 0;
    hasDraggedRef.current = false;
    velocityRef.current = 0;
    nudgeRemainingRef.current = 0;

    const handleWindowMouseMove = (moveEvent: MouseEvent) => {
      const now = performance.now();
      const dx = moveEvent.clientX - dragLastXRef.current;
      const dt = Math.max(4, now - dragLastTimeRef.current) / 1000;

      offsetRef.current = wrapOffset(offsetRef.current - dx, loopWidthRef.current);
      applyTransform();

      const instVel = -dx / dt;
      velocityRef.current = velocityRef.current * 0.4 + instVel * 0.6;

      dragLastXRef.current = moveEvent.clientX;
      dragLastTimeRef.current = now;
      dragMovedDistRef.current += Math.abs(dx);
      if (dragMovedDistRef.current > 6) {
        hasDraggedRef.current = true;
      }
    };

    const handleWindowMouseUp = () => {
      isDraggingRef.current = false;
      setIsDraggingUI(false);
      velocityRef.current = Math.max(-1800, Math.min(1800, velocityRef.current));
      window.removeEventListener('mousemove', handleWindowMouseMove);
      window.removeEventListener('mouseup', handleWindowMouseUp);

      setTimeout(() => {
        hasDraggedRef.current = false;
      }, 150);
    };

    window.addEventListener('mousemove', handleWindowMouseMove);
    window.addEventListener('mouseup', handleWindowMouseUp);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (performance.now() - lastTouchTimeRef.current < 800) return;
    if (!wrapperRef.current) return;

    const rect = wrapperRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;

    const rawNorm = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouseNormXRef.current = Math.max(-1, Math.min(1, rawNorm));
    isHoveringRef.current = true;
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    handleMouseMove(e);
  };

  const handleMouseLeave = () => {
    isHoveringRef.current = false;
    mouseNormXRef.current = 0;
  };

  const handleDirectionControl = (nextDir: 'forward' | 'reverse') => {
    setDirection(nextDir);
    const step = window.innerWidth <= 480 ? 280 : 354;
    nudgeRemainingRef.current += nextDir === 'forward' ? step : -step;
  };

  const handleCardClick = (item: GalleryItem) => {
    if (hasDraggedRef.current) return;
    if (onImageClick) {
      onImageClick(item);
    }
  };

  return (
    <section id="gallery" className="section gallery-section" aria-label="Customer Installation Gallery">
      <div className="container">
        <div className="gallery-header-row">
          <div className="gallery-title-wrap">
            <span className="badge-tag">OUR GALLERY</span>
            <h2 className="gallery-main-title">Real Installations. Happy Customers.</h2>
          </div>

          {/* Direction Navigation Controls */}
          <div className="gallery-nav-controls">
            <button
              onClick={() => handleDirectionControl('reverse')}
              className={`gallery-nav-btn ${direction === 'reverse' ? 'active-nav' : ''}`}
              aria-label="Loop towards right"
              title="Move left to right"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={() => handleDirectionControl('forward')}
              className={`gallery-nav-btn ${direction === 'forward' ? 'active-nav' : ''}`}
              aria-label="Loop towards left"
              title="Move right to left"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* Continuous Interactive Infinite Loop Gallery Track */}
        <div
          ref={wrapperRef}
          className={`gallery-loop-wrapper ${isDraggingUI ? 'is-dragging' : ''}`}
          onMouseDown={handleMouseDown}
          onMouseEnter={handleMouseEnter}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <div ref={trackRef} className="gallery-loop-track">
            {/* Primary Image Set */}
            <div ref={firstGroupRef} className="gallery-loop-group">
              {GALLERY_ITEMS.map((item, idx) => (
                <div
                  key={`primary-${item.id}-${idx}`}
                  className="gallery-image-card"
                  onClick={() => handleCardClick(item)}
                  title={`${item.title} - Click to view full image`}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="gallery-image-photo"
                    loading="lazy"
                    draggable={false}
                  />
                  <div className="gallery-image-overlay">
                    <div className="gallery-view-icon">
                      <Eye size={22} />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Cloned Duplicate Set for 100% Seamless Infinite Looping */}
            <div className="gallery-loop-group" aria-hidden="true">
              {GALLERY_ITEMS.map((item, idx) => (
                <div
                  key={`duplicate-${item.id}-${idx}`}
                  className="gallery-image-card"
                  onClick={() => handleCardClick(item)}
                  title={`${item.title} - Click to view full image`}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="gallery-image-photo"
                    loading="lazy"
                    draggable={false}
                  />
                  <div className="gallery-image-overlay">
                    <div className="gallery-view-icon">
                      <Eye size={22} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
