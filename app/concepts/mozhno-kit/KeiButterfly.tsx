"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { KeiMood } from "./types";

const CORAL_BUTTERFLY = {
  core: "#fff4d4",
  inner: "#ffab62",
  mid: "#ff603d",
  edge: "#ff483b",
  tip: "#ff9b85",
  body: "#e35036",
};

export function KeiButterfly({
  mood,
  size = 144,
  onTap,
}: {
  mood: KeiMood;
  size?: number;
  onTap?: () => void;
}) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const [bursting, setBursting] = useState(false);
  const burstTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (burstTimerRef.current) clearTimeout(burstTimerRef.current);
    };
  }, []);

  const colors = CORAL_BUTTERFLY;
  const isMini = size < 56;
  const blurScale = isMini ? 0.45 : 1;

  function handleClick() {
    if (!onTap) return;
    if (burstTimerRef.current) clearTimeout(burstTimerRef.current);
    setBursting(true);
    burstTimerRef.current = setTimeout(() => setBursting(false), 780);
    onTap();
  }

  const gFrontUp = `${uid}-fu`;
  const gFrontLow = `${uid}-fl`;
  const gBackUp = `${uid}-bu`;
  const gBackLow = `${uid}-bl`;
  const gCoreGlow = `${uid}-cg`;
  const gAura = `${uid}-au`;
  const gTip = `${uid}-tp`;
  const gAnt = `${uid}-an`;

  const fAura = `${uid}-fa`;
  const fBack = `${uid}-fb`;
  const fSoft = `${uid}-fs`;
  const fSilk = `${uid}-fk`;
  const fCore = `${uid}-fc`;

  return (
    <div
      className="mz-bf-stage"
      data-mood={mood}
      data-burst={bursting ? "true" : "false"}
      data-mini={isMini ? "true" : "false"}
      style={{ width: size, height: size, cursor: onTap ? "pointer" : "default" }}
      role={onTap ? "button" : undefined}
      tabIndex={onTap ? 0 : undefined}
      aria-label={onTap ? "Кэи-бабочка — нажми, чтобы взмахнула крыльями" : "Кэи"}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (onTap && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          handleClick();
        }
      }}
    >
      {!isMini && mood === "listening" && (
        <>
          <span className="mz-bf-ring" aria-hidden="true" />
          <span className="mz-bf-ring mz-bf-ring--delay" aria-hidden="true" />
        </>
      )}

      <div className="mz-bf-hover">
        <svg
          className="mz-bf-svg"
          viewBox="0 0 220 220"
          fill="none"
          overflow="visible"
          aria-hidden="true"
        >
          <defs>
            <filter id={fAura} x="-55%" y="-55%" width="210%" height="210%">
              <feGaussianBlur stdDeviation={13 * blurScale} />
            </filter>
            <filter id={fSoft} x="-45%" y="-45%" width="190%" height="190%">
              <feGaussianBlur stdDeviation={3.6 * blurScale} />
            </filter>
            <filter id={fBack} x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation={1.8 * blurScale} />
            </filter>
            <filter id={fSilk} x="-35%" y="-35%" width="170%" height="170%">
              <feGaussianBlur stdDeviation={1.15 * blurScale} />
            </filter>
            <filter id={fCore} x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation={1.0 * blurScale} />
            </filter>

            <radialGradient id={gAura} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={colors.inner} stopOpacity="0.46" />
              <stop offset="48%" stopColor={colors.mid} stopOpacity="0.20" />
              <stop offset="100%" stopColor={colors.tip} stopOpacity="0" />
            </radialGradient>

            <radialGradient id={gFrontUp} cx="94%" cy="90%" r="108%" fx="88%" fy="84%">
              <stop offset="0%" stopColor={colors.core} stopOpacity="0.98" />
              <stop offset="22%" stopColor={colors.inner} stopOpacity="0.94" />
              <stop offset="50%" stopColor={colors.mid} stopOpacity="0.92" />
              <stop offset="76%" stopColor={colors.edge} stopOpacity="0.82" />
              <stop offset="100%" stopColor={colors.tip} stopOpacity="0.18" />
            </radialGradient>

            <radialGradient id={gFrontLow} cx="88%" cy="18%" r="104%" fx="84%" fy="24%">
              <stop offset="0%" stopColor={colors.core} stopOpacity="0.96" />
              <stop offset="26%" stopColor={colors.inner} stopOpacity="0.92" />
              <stop offset="56%" stopColor={colors.mid} stopOpacity="0.88" />
              <stop offset="82%" stopColor={colors.edge} stopOpacity="0.72" />
              <stop offset="100%" stopColor={colors.tip} stopOpacity="0.14" />
            </radialGradient>

            <radialGradient id={gBackUp} cx="8%" cy="90%" r="108%" fx="14%" fy="84%">
              <stop offset="0%" stopColor={colors.core} stopOpacity="0.96" />
              <stop offset="24%" stopColor={colors.inner} stopOpacity="0.92" />
              <stop offset="52%" stopColor={colors.mid} stopOpacity="0.88" />
              <stop offset="78%" stopColor={colors.edge} stopOpacity="0.72" />
              <stop offset="100%" stopColor={colors.tip} stopOpacity="0.16" />
            </radialGradient>

            <radialGradient id={gBackLow} cx="12%" cy="18%" r="104%" fx="16%" fy="24%">
              <stop offset="0%" stopColor={colors.core} stopOpacity="0.94" />
              <stop offset="26%" stopColor={colors.inner} stopOpacity="0.90" />
              <stop offset="56%" stopColor={colors.mid} stopOpacity="0.84" />
              <stop offset="82%" stopColor={colors.edge} stopOpacity="0.68" />
              <stop offset="100%" stopColor={colors.tip} stopOpacity="0.14" />
            </radialGradient>

            <radialGradient id={gCoreGlow} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={colors.core} stopOpacity="0.98" />
              <stop offset="52%" stopColor={colors.inner} stopOpacity="0.50" />
              <stop offset="100%" stopColor={colors.mid} stopOpacity="0" />
            </radialGradient>

            <radialGradient id={gTip} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={colors.mid} stopOpacity="0.54" />
              <stop offset="48%" stopColor={colors.edge} stopOpacity="0.24" />
              <stop offset="100%" stopColor={colors.tip} stopOpacity="0" />
            </radialGradient>

            <linearGradient id={gAnt} x1="0%" y1="100%" x2="20%" y2="0%">
              <stop offset="0%" stopColor={colors.body} stopOpacity="0.72" />
              <stop offset="100%" stopColor={colors.edge} stopOpacity="0" />
            </linearGradient>
          </defs>

          <g className="mz-bf-poise" transform="rotate(-10 110 112)">
            <ellipse
              className="mz-bf-aura"
              cx="110"
              cy="110"
              rx="82"
              ry="72"
              fill={`url(#${gAura})`}
              filter={`url(#${fAura})`}
            />

            {/* Lower-right hindwing (bl) */}
            <g className="mz-bf-wing mz-bf-wing--bl">
              <path
                d="M 112 114 C 138 112, 176 124, 180 156 C 182 184, 154 196, 128 176 C 114 166, 111 138, 112 114 Z"
                fill={`url(#${gBackLow})`}
                opacity="0.40"
                filter={`url(#${fSoft})`}
              />
              <path
                d="M 112 114 C 138 112, 176 124, 180 156 C 182 184, 154 196, 128 176 C 114 166, 111 138, 112 114 Z"
                fill={`url(#${gBackLow})`}
                filter={`url(#${fBack})`}
              />
            </g>

            {/* Upper-right forewing (bu) */}
            <g className="mz-bf-wing mz-bf-wing--bu">
              <path
                d="M 112 108 C 118 68, 136 30, 168 20 C 198 12, 210 34, 200 68 C 188 102, 148 114, 112 108 Z"
                fill={`url(#${gBackUp})`}
                opacity="0.38"
                filter={`url(#${fAura})`}
              />
              <path
                d="M 112 108 C 118 68, 136 30, 168 20 C 198 12, 210 34, 200 68 C 188 102, 148 114, 112 108 Z"
                fill={`url(#${gBackUp})`}
                filter={`url(#${fBack})`}
              />
              <path
                d="M 115 104 C 134 94, 160 76, 172 52 C 178 40, 158 38, 142 52 C 128 66, 118 88, 115 104 Z"
                fill={`url(#${gCoreGlow})`}
                opacity="0.54"
                filter={`url(#${fSoft})`}
              />
              <ellipse
                className="mz-bf-mist mz-bf-mist--r"
                cx="192"
                cy="34"
                rx="28"
                ry="22"
                fill={`url(#${gTip})`}
                filter={`url(#${fAura})`}
              />
            </g>

            {/* Lower-left hindwing (fl) */}
            <g className="mz-bf-wing mz-bf-wing--fl">
              <path
                d="M 108 114 C 82 112, 44 124, 40 156 C 38 184, 66 196, 92 176 C 106 166, 109 138, 108 114 Z"
                fill={`url(#${gFrontLow})`}
                opacity="0.44"
                filter={`url(#${fSoft})`}
              />
              <path
                d="M 108 114 C 82 112, 44 124, 40 156 C 38 184, 66 196, 92 176 C 106 166, 109 138, 108 114 Z"
                fill={`url(#${gFrontLow})`}
                filter={`url(#${fSilk})`}
              />
            </g>

            {/* Upper-left forewing (fu) */}
            <g className="mz-bf-wing mz-bf-wing--fu">
              <path
                d="M 108 108 C 102 68, 84 30, 52 20 C 22 12, 10 34, 20 68 C 32 102, 72 114, 108 108 Z"
                fill={`url(#${gFrontUp})`}
                opacity="0.44"
                filter={`url(#${fAura})`}
              />
              <path
                d="M 108 108 C 102 68, 84 30, 52 20 C 22 12, 10 34, 20 68 C 32 102, 72 114, 108 108 Z"
                fill={`url(#${gFrontUp})`}
                filter={`url(#${fSilk})`}
              />
              <path
                d="M 105 104 C 86 94, 60 76, 48 52 C 42 40, 62 38, 78 52 C 92 66, 102 88, 105 104 Z"
                fill={`url(#${gCoreGlow})`}
                opacity="0.68"
                filter={`url(#${fSoft})`}
              />
              <ellipse
                className="mz-bf-mist mz-bf-mist--l"
                cx="28"
                cy="34"
                rx="30"
                ry="22"
                fill={`url(#${gTip})`}
                filter={`url(#${fAura})`}
              />
            </g>

            <ellipse
              cx="110"
              cy="112"
              rx="18"
              ry="24"
              fill={`url(#${gCoreGlow})`}
              filter={`url(#${fSoft})`}
            />

            <g className="mz-bf-body">
              <path
                d="M 110 90 C 114 90, 115 112, 112 136 C 111 143, 107 143, 106 136 C 105 112, 106 90, 110 90 Z"
                fill={colors.body}
                opacity="0.70"
                filter={`url(#${fCore})`}
              />
              <ellipse
                cx="110"
                cy="104"
                rx="3.0"
                ry="10"
                fill={colors.core}
                opacity="0.80"
                filter={`url(#${fCore})`}
              />
              <path
                d="M 109 92 C 105 78, 101 68, 93 60"
                stroke={`url(#${gAnt})`}
                strokeWidth="1.4"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M 112 92 C 117 76, 125 66, 135 59"
                stroke={`url(#${gAnt})`}
                strokeWidth="1.4"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}
