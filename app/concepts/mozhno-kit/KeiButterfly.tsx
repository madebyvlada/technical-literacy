"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ButterflyPalette, KeiMood } from "./types";

const CORAL_BUTTERFLY: ButterflyPalette = {
  core: "#ff5424",
  inner: "#ff7e4e",
  mid: "#ff6248",
  edge: "#ff9cb8",
  tip: "#ffd2b4",
  body: "#e24d42",
};

/**
 * Anatomically grounded 4-wing 3/4-profile abstract gradient butterfly (pin №29 vibe):
 * - Single thorax hinge at (130, 124), tilted naturally along flight axis
 * - Near (left) forewing: broad silky teardrop sweeping up-left to (40, 42)
 * - Near (left) hindwing: rounded overlapping fan tucked seamlessly beneath forewing with soft teardrop tail
 * - Far (right) forewing: properly foreshortened (~65% width) rising behind thorax to (194, 48)
 * - Far (right) hindwing: 4th wing foreshortened (~65% width) tucked smoothly beneath far forewing
 * - Zero background colored shadow: pure #FFFFFF air surrounds Kei cleanly
 */
export function KeiButterfly({
  mood,
  size = 168,
  palette,
  crisp = false,
  onTap,
}: {
  mood: KeiMood;
  size?: number;
  palette?: ButterflyPalette;
  crisp?: boolean;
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

  const colors = palette ?? CORAL_BUTTERFLY;
  const isMini = size < 56;
  const blurScale = isMini ? 0.42 : 1;
  const nearBlur = (crisp ? 0.55 : 1.25) * blurScale;
  const farBlur = (crisp ? 0.95 : 1.9) * blurScale;
  const softBlur = (crisp ? 1.8 : 3.2) * blurScale;
  const coreBlur = (crisp ? 1.2 : 2.6) * blurScale;

  function handleClick() {
    if (!onTap) return;
    if (burstTimerRef.current) clearTimeout(burstTimerRef.current);
    setBursting(true);
    burstTimerRef.current = setTimeout(() => setBursting(false), 780);
    onTap();
  }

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
          viewBox="0 0 240 240"
          fill="none"
          overflow="visible"
          aria-hidden="true"
        >
          <defs>
            <filter id={`${uid}-nf`} x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation={nearBlur} />
            </filter>
            <filter id={`${uid}-ff`} x="-45%" y="-45%" width="190%" height="190%">
              <feGaussianBlur stdDeviation={farBlur} />
            </filter>
            <filter id={`${uid}-sf`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation={softBlur} />
            </filter>
            <filter id={`${uid}-cf`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation={coreBlur} />
            </filter>

            {/* Near upper forewing: hot coral heart -> warm peach -> rosy edge */}
            <radialGradient id={`${uid}-nf-g`} cx="86%" cy="88%" r="102%" fx="82%" fy="84%">
              <stop offset="0%" stopColor={colors.core} stopOpacity="0.98" />
              <stop offset="28%" stopColor={colors.inner} stopOpacity="0.92" />
              <stop offset="62%" stopColor={colors.mid} stopOpacity="0.82" />
              <stop offset="100%" stopColor={colors.edge} stopOpacity="0.46" />
            </radialGradient>

            {/* Near lower hindwing */}
            <radialGradient id={`${uid}-nh-g`} cx="82%" cy="18%" r="98%" fx="78%" fy="22%">
              <stop offset="0%" stopColor={colors.core} stopOpacity="0.96" />
              <stop offset="32%" stopColor={colors.inner} stopOpacity="0.86" />
              <stop offset="68%" stopColor={colors.edge} stopOpacity="0.62" />
              <stop offset="100%" stopColor={colors.edge} stopOpacity="0.22" />
            </radialGradient>

            {/* Far upper forewing (foreshortened in 3/4 view) */}
            <linearGradient id={`${uid}-ff-g`} x1="8%" y1="90%" x2="92%" y2="12%">
              <stop offset="0%" stopColor={colors.core} stopOpacity="0.92" />
              <stop offset="48%" stopColor={colors.inner} stopOpacity="0.80" />
              <stop offset="100%" stopColor={colors.edge} stopOpacity="0.44" />
            </linearGradient>

            {/* Far lower hindwing (4th wing, softly tucked behind body) */}
            <radialGradient id={`${uid}-fh-g`} cx="18%" cy="16%" r="96%" fx="22%" fy="22%">
              <stop offset="0%" stopColor={colors.core} stopOpacity="0.88" />
              <stop offset="42%" stopColor={colors.inner} stopOpacity="0.72" />
              <stop offset="80%" stopColor={colors.edge} stopOpacity="0.46" />
              <stop offset="100%" stopColor={colors.edge} stopOpacity="0.16" />
            </radialGradient>

            <linearGradient id={`${uid}-ant-g`} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={colors.body} stopOpacity="0.68" />
              <stop offset="100%" stopColor={colors.edge} stopOpacity="0.06" />
            </linearGradient>
          </defs>

          {/* Back pair (far side in 3/4 perspective, hinged at thorax 130, 124) */}
          <g className="mz-bf-wing mz-bf-wing--bu">
            {/* Far lower hindwing (4th wing, tucked cleanly beneath far forewing with paired swallowtail droplet) */}
            <path
              d="M 129 128 C 148 126, 169 138, 171 158 C 172 173, 163 183, 154 185 C 153 187, 156 194, 158 200 C 160 204, 156 206, 153 202 C 149 196, 146 189, 140 186 C 127 183, 121 164, 124 144 C 125 136, 127 130, 129 128 Z"
              fill={`url(#${uid}-fh-g)`}
              opacity="0.44"
              filter={`url(#${uid}-sf)`}
            />
            <path
              d="M 129 128 C 148 126, 169 138, 171 158 C 172 173, 163 183, 154 185 C 153 187, 156 194, 158 200 C 160 204, 156 206, 153 202 C 149 196, 146 189, 140 186 C 127 183, 121 164, 124 144 C 125 136, 127 130, 129 128 Z"
              fill={`url(#${uid}-fh-g)`}
              filter={`url(#${uid}-ff)`}
            />

            {/* Far upper forewing (broad foreshortened butterfly sail, NOT narrow ear) */}
            <path
              d="M 131 124 C 134 92, 150 54, 178 44 C 194 38, 200 54, 193 78 C 185 106, 158 124, 132 128 Z"
              fill={`url(#${uid}-ff-g)`}
              opacity="0.38"
              filter={`url(#${uid}-sf)`}
            />
            <path
              d="M 131 124 C 134 92, 150 54, 178 44 C 194 38, 200 54, 193 78 C 185 106, 158 124, 132 128 Z"
              fill={`url(#${uid}-ff-g)`}
              filter={`url(#${uid}-ff)`}
            />
          </g>

          {/* Front pair (near side, full graceful silhouette hinged at thorax 130, 124) */}
          <g className="mz-bf-wing mz-bf-wing--fu">
            {/* Near lower hindwing (overlapping seam directly beneath forewing) */}
            <path
              d="M 128 128 C 102 124, 66 132, 58 156 C 52 174, 66 188, 76 189 C 78 190, 74 198, 71 205 C 69 210, 73 213, 77 208 C 82 201, 86 193, 94 192 C 110 190, 124 176, 128 154 C 130 142, 130 132, 128 128 Z"
              fill={`url(#${uid}-nh-g)`}
              opacity="0.44"
              filter={`url(#${uid}-sf)`}
            />
            <path
              d="M 128 128 C 102 124, 66 132, 58 156 C 52 174, 66 188, 76 189 C 78 190, 74 198, 71 205 C 69 210, 73 213, 77 208 C 82 201, 86 193, 94 192 C 110 190, 124 176, 128 154 C 130 142, 130 132, 128 128 Z"
              fill={`url(#${uid}-nh-g)`}
              filter={`url(#${uid}-nf)`}
            />

            {/* Near upper forewing (wide natural sail sweeping up-left) */}
            <path
              d="M 130 125 C 94 128, 48 118, 36 82 C 28 56, 38 36, 56 38 C 82 40, 114 78, 129 112 C 131 118, 131 122, 130 125 Z"
              fill={`url(#${uid}-nf-g)`}
              opacity="0.42"
              filter={`url(#${uid}-sf)`}
            />
            <path
              d="M 130 125 C 94 128, 48 118, 36 82 C 28 56, 38 36, 56 38 C 82 40, 114 78, 129 112 C 131 118, 131 122, 130 125 Z"
              fill={`url(#${uid}-nf-g)`}
              filter={`url(#${uid}-nf)`}
            />

            {/* Soft sunlit peach inner sheen on main sail */}
            <ellipse
              cx="76"
              cy="84"
              rx="28"
              ry="16"
              transform="rotate(-32 76 84)"
              fill={colors.tip}
              opacity="0.28"
              filter={`url(#${uid}-sf)`}
            />
          </g>

          {/* Subtle glowing thorax heart binding all 4 wings seamlessly */}
          <ellipse
            cx="128"
            cy="126"
            rx="16"
            ry="20"
            transform="rotate(24 128 126)"
            fill={colors.core}
            opacity="0.52"
            filter={`url(#${uid}-cf)`}
          />

          {/* Tilted translucent body following the 3/4 flight axis (head up-right -> tail down-left) */}
          <g className="mz-bf-body">
            <path
              d="M 138 110 C 142 112, 136 128, 128 146 C 122 158, 116 164, 114 162 C 111 159, 115 148, 121 136 C 128 122, 134 109, 138 110 Z"
              fill={colors.body}
              opacity="0.62"
              filter={`url(#${uid}-nf)`}
            />
            <ellipse
              cx="136"
              cy="112"
              rx="3.4"
              ry="3.6"
              fill={colors.body}
              opacity="0.66"
              filter={`url(#${uid}-nf)`}
            />
            {/* Delicate curved antennae sweeping forward-right */}
            <path
              d="M 138 110 C 146 96, 158 88, 170 86"
              stroke={`url(#${uid}-ant-g)`}
              strokeWidth="1.35"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M 135 110 C 141 96, 150 86, 161 81"
              stroke={`url(#${uid}-ant-g)`}
              strokeWidth="1.15"
              strokeLinecap="round"
              fill="none"
              opacity="0.72"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}
