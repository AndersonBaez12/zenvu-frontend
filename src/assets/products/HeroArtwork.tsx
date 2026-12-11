import React from 'react';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';
import { PRIMITIVE_COLORS } from '../../theme/tokens';

const LIME_ACCENT = PRIMITIVE_COLORS.lime[500];

export type HeroArtworkId = 'hero-tech' | 'hero-workspace' | 'hero-audio';

export interface HeroArtworkProps {
  readonly artwork: HeroArtworkId;
  readonly isDark: boolean;
  readonly preserveAspectRatio: string;
  readonly contactShadow: string;
  readonly gradId: (name: string) => string;
}

export function HeroArtwork({
  artwork,
  isDark,
  preserveAspectRatio,
  contactShadow,
  gradId,
}: HeroArtworkProps): React.JSX.Element {
  const pedestalTop = isDark ? '#323430' : '#D5CFC8';
  const pedestalFront = isDark ? '#252723' : '#C3BCB4';
  const pedestalSide = isDark ? '#1D1F1C' : '#B5AEA5';
  const heroBgStart = isDark ? '#262824' : '#ECE8E3';
  const heroBgEnd = isDark ? '#1B1C19' : '#D7D1CA';

  switch (artwork) {
    case 'hero-tech': {
      const bgId = gradId('heroBg1');
      return (
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 320 200"
          preserveAspectRatio={preserveAspectRatio}
        >
          <Defs>
            <LinearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor={heroBgStart} />
              <Stop offset="100%" stopColor={heroBgEnd} />
            </LinearGradient>
          </Defs>
          <Rect width="320" height="200" fill={`url(#${bgId})`} />
          <Path d="M180 120 L320 120 L320 200 L180 200 Z" fill={pedestalSide} />
          <Path d="M64 148 L224 148 L224 200 L64 200 Z" fill={pedestalFront} />
          <Path d="M64 148 L88 134 L244 134 L224 148 Z" fill={pedestalTop} />
          <Path d="M204 42 H316 V118 H194 Z" fill="#1F211E" stroke="#4D504A" strokeWidth="2" />
          <Path d="M210 50 H312 V112 H202 Z" fill="#2C3029" />
          <Path d="M190 118 H320 V126 H186 Z" fill="#3B3D38" />
          <Ellipse cx="144" cy="144" rx="48" ry="8" fill={contactShadow} />
          <Path
            d="M100 100 C100 44, 188 44, 188 100"
            stroke="#1F201D"
            strokeWidth="12"
            strokeLinecap="round"
            fill="none"
          />
          <Ellipse cx="104" cy="116" rx="18" ry="26" fill="#252723" stroke="#4A4D47" strokeWidth="1.5" />
          <Ellipse cx="184" cy="116" rx="18" ry="26" fill="#252723" stroke="#4A4D47" strokeWidth="1.5" />
          <Circle cx="184" cy="130" r="2.2" fill={LIME_ACCENT} />
        </Svg>
      );
    }

    case 'hero-workspace': {
      const bgId = gradId('heroBg2');
      const waveId = gradId('heroLapWave');
      return (
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 320 200"
          preserveAspectRatio={preserveAspectRatio}
        >
          <Defs>
            <LinearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor={heroBgStart} />
              <Stop offset="100%" stopColor={heroBgEnd} />
            </LinearGradient>
            <LinearGradient id={waveId} x1="0" y1="1" x2="1" y2="0">
              <Stop offset="0%" stopColor="#3B5414" />
              <Stop offset="70%" stopColor={LIME_ACCENT} />
              <Stop offset="100%" stopColor="#C9F73E" />
            </LinearGradient>
          </Defs>
          <Rect width="320" height="200" fill={`url(#${bgId})`} />
          <Path d="M40 154 L296 154 L296 200 L40 200 Z" fill={pedestalFront} />
          <Path d="M40 154 L68 136 L312 136 L296 154 Z" fill={pedestalTop} />
          <Ellipse cx="176" cy="148" rx="88" ry="9" fill={contactShadow} />
          <Rect x="108" y="34" width="136" height="86" rx="7" fill="#1B1C19" stroke="#4E504B" strokeWidth="2" />
          <Rect x="115" y="41" width="122" height="72" rx="3" fill="#182010" />
          <Path
            d="M115 96 C142 74, 174 106, 206 72 C218 59, 228 64, 237 54 L237 113 L115 113 Z"
            fill={`url(#${waveId})`}
            opacity="0.85"
          />
          <Path d="M106 120 H246 L266 144 H86 Z" fill="#2F312D" stroke="#4D504A" strokeWidth="1.5" />
        </Svg>
      );
    }

    case 'hero-audio': {
      const bgId = gradId('heroBg3');
      return (
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 320 200"
          preserveAspectRatio={preserveAspectRatio}
        >
          <Defs>
            <LinearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor={heroBgStart} />
              <Stop offset="100%" stopColor={heroBgEnd} />
            </LinearGradient>
          </Defs>
          <Rect width="320" height="200" fill={`url(#${bgId})`} />
          <Path d="M52 146 L284 146 L284 200 L52 200 Z" fill={pedestalFront} />
          <Path d="M52 146 L76 130 L300 130 L284 146 Z" fill={pedestalTop} />
          <Ellipse cx="128" cy="140" rx="34" ry="7" fill={contactShadow} />
          <Rect x="98" y="64" width="60" height="72" rx="16" fill="#232522" stroke="#575A54" strokeWidth="2" />
          <Circle cx="128" cy="100" r="18" stroke={LIME_ACCENT} strokeWidth="4.5" fill="none" />
          <Ellipse cx="218" cy="140" rx="44" ry="7" fill={contactShadow} />
          <Rect x="184" y="48" width="68" height="90" rx="14" fill="#1A1B18" stroke="#4D504A" strokeWidth="2" />
          <Circle cx="218" cy="84" r="18" fill="#2A2C28" stroke={LIME_ACCENT} strokeWidth="1.6" />
          <Circle cx="218" cy="118" r="10" fill="#2A2C28" stroke="#4E504B" strokeWidth="1.4" />
        </Svg>
      );
    }
  }
}
