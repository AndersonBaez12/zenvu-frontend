import React, { useId } from 'react';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  Line,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';
import { PRIMITIVE_COLORS } from '../../theme/tokens';
import type { ProductArtworkId } from '../../types/domain';
import { HeroArtwork } from './HeroArtwork';
import { WearableArtwork } from './WearableArtwork';

const LIME_ACCENT = PRIMITIVE_COLORS.lime[500];

export interface ProductArtworkProps {
  readonly artwork: ProductArtworkId;
  readonly isDark?: boolean;
  readonly fitMode?: 'contain' | 'cover';
}

export function ProductArtwork({
  artwork,
  isDark = false,
  fitMode = 'contain',
}: ProductArtworkProps): React.JSX.Element {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const gradId = (name: string): string => `zenvu_${uid}_${name}`;

  const preserveAspectRatio =
    fitMode === 'cover' ? 'xMidYMid slice' : 'xMidYMid meet';
  const contactShadow = isDark ? 'rgba(0,0,0,0.45)' : 'rgba(27,27,25,0.14)';

  switch (artwork) {
    case 'hero-tech':
    case 'hero-workspace':
    case 'hero-audio':
      return (
        <HeroArtwork
          artwork={artwork}
          isDark={isDark}
          preserveAspectRatio={preserveAspectRatio}
          contactShadow={contactShadow}
          gradId={gradId}
        />
      );

    case 'smartwatch-minimal':
    case 'smartphone-nova':
    case 'tablet-studio':
    case 'cargador-gan':
      return (
        <WearableArtwork
          artwork={artwork}
          preserveAspectRatio={preserveAspectRatio}
          contactShadow={contactShadow}
          gradId={gradId}
        />
      );

    case 'laptop-z15': {
      const screenId = gradId('lapScreen');
      const waveId = gradId('lapWave');
      const deckId = gradId('lapDeck');
      return (
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 320 240"
          preserveAspectRatio={preserveAspectRatio}
        >
          <Defs>
            <LinearGradient id={screenId} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor="#1A2210" />
              <Stop offset="50%" stopColor="#3B5414" />
              <Stop offset="100%" stopColor="#141810" />
            </LinearGradient>
            <LinearGradient id={waveId} x1="0" y1="1" x2="1" y2="0">
              <Stop offset="0%" stopColor="#5C7B0E" stopOpacity="0.3" />
              <Stop offset="55%" stopColor={LIME_ACCENT} stopOpacity="0.92" />
              <Stop offset="100%" stopColor="#C9F73E" stopOpacity="0.7" />
            </LinearGradient>
            <LinearGradient id={deckId} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#3A3C38" />
              <Stop offset="100%" stopColor="#1E201D" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="160" cy="196" rx="116" ry="14" fill={contactShadow} />
          <Path
            d="M84 44 H244 A8 8 0 0 1 252 52 V146 A6 6 0 0 1 246 152 H82 A6 6 0 0 1 76 146 V52 A8 8 0 0 1 84 44 Z"
            fill="#1D1E1B"
            stroke="#42443F"
            strokeWidth="2"
          />
          <Rect x="84" y="52" width="160" height="92" rx="4" fill={`url(#${screenId})`} />
          <Path
            d="M84 122 C116 96, 148 134, 184 96 C206 72, 224 88, 244 68 L244 144 L84 144 Z"
            fill={`url(#${waveId})`}
          />
          <Path
            d="M84 134 C124 114, 166 138, 212 104 C224 95, 234 94, 244 90"
            stroke="#D6FA68"
            strokeWidth="2.5"
            fill="none"
            opacity="0.7"
          />
          <Circle cx="164" cy="48" r="1.8" fill="#575954" />
          <Path
            d="M76 152 L248 152 L276 184 C278 187 276 190 271 190 L52 190 C47 190 45 187 47 184 Z"
            fill={`url(#${deckId})`}
            stroke="#4A4C47"
            strokeWidth="1.5"
          />
          <Path d="M84 158 L240 158 L254 174 L70 174 Z" fill="#171816" opacity="0.85" />
          <Rect x="134" y="177" width="54" height="9" rx="3" fill="#2A2C28" stroke="#444641" strokeWidth="1" />
          <Path d="M52 190 H271 L268 195 H55 Z" fill="#141513" />
        </Svg>
      );
    }

    case 'audifonos-pro-x': {
      const bandId = gradId('hpBand');
      const cupId = gradId('hpCup');
      return (
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 320 240"
          preserveAspectRatio={preserveAspectRatio}
        >
          <Defs>
            <LinearGradient id={bandId} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor="#3B3D39" />
              <Stop offset="50%" stopColor="#1D1E1B" />
              <Stop offset="100%" stopColor="#2D2F2B" />
            </LinearGradient>
            <LinearGradient id={cupId} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#363834" />
              <Stop offset="100%" stopColor="#171816" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="160" cy="204" rx="78" ry="12" fill={contactShadow} />
          <Path
            d="M92 132 C92 64, 228 64, 228 132"
            stroke={`url(#${bandId})`}
            strokeWidth="16"
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M100 132 C100 74, 220 74, 220 132"
            stroke="#50524D"
            strokeWidth="2.5"
            fill="none"
            opacity="0.6"
          />
          <Rect x="84" y="122" width="12" height="24" rx="5" fill="#464843" />
          <Rect x="224" y="122" width="12" height="24" rx="5" fill="#464843" />
          <Ellipse cx="110" cy="160" rx="22" ry="34" fill="#121311" />
          <Ellipse cx="96" cy="160" rx="21" ry="33" fill={`url(#${cupId})`} stroke="#484A45" strokeWidth="1.5" />
          <Ellipse cx="210" cy="160" rx="22" ry="34" fill="#121311" />
          <Ellipse cx="224" cy="160" rx="21" ry="33" fill={`url(#${cupId})`} stroke="#484A45" strokeWidth="1.5" />
          <Circle cx="94" cy="158" r="10" fill="#222420" stroke="#3E403B" strokeWidth="1.2" />
          <Circle cx="226" cy="158" r="10" fill="#222420" stroke="#3E403B" strokeWidth="1.2" />
          <Circle cx="226" cy="182" r="2.2" fill={LIME_ACCENT} />
        </Svg>
      );
    }

    case 'control-gaming': {
      const padId = gradId('padBody');
      return (
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 320 240"
          preserveAspectRatio={preserveAspectRatio}
        >
          <Defs>
            <LinearGradient id={padId} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#3B3D39" />
              <Stop offset="100%" stopColor="#1B1C19" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="160" cy="196" rx="96" ry="12" fill={contactShadow} />
          <Path
            d="M98 76 H222 C244 76, 260 94, 264 126 L268 164 C270 182, 254 192, 240 184 L214 166 C206 160, 198 158, 188 158 H132 C122 158, 114 160, 106 166 L80 184 C66 192, 50 182, 52 164 L56 126 C60 94, 76 76, 98 76 Z"
            fill={`url(#${padId})`}
            stroke="#50524D"
            strokeWidth="2"
          />
          <Circle cx="106" cy="116" r="15" fill="#151614" stroke="#454742" strokeWidth="1.5" />
          <Circle cx="106" cy="116" r="8" fill="#2A2C28" />
          <Circle cx="188" cy="136" r="14" fill="#151614" stroke="#454742" strokeWidth="1.5" />
          <Circle cx="188" cy="136" r="7" fill="#2A2C28" />
          <Rect x="122" y="128" width="20" height="7" rx="2" fill="#171816" />
          <Rect x="128.5" y="121.5" width="7" height="20" rx="2" fill="#171816" />
          <Circle cx="216" cy="102" r="5" fill="#282A26" stroke="#62645E" strokeWidth="1.2" />
          <Circle cx="230" cy="114" r="5" fill="#282A26" stroke="#62645E" strokeWidth="1.2" />
          <Circle cx="216" cy="126" r="5" fill="#282A26" stroke={LIME_ACCENT} strokeWidth="1.5" />
          <Circle cx="202" cy="114" r="5" fill="#282A26" stroke="#62645E" strokeWidth="1.2" />
          <Rect x="148" y="96" width="24" height="5" rx="2.5" fill={LIME_ACCENT} />
        </Svg>
      );
    }

    case 'sneakers-blancos': {
      const upperId = gradId('shoeUpper');
      const soleId = gradId('shoeSole');
      return (
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 320 240"
          preserveAspectRatio={preserveAspectRatio}
        >
          <Defs>
            <LinearGradient id={upperId} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor="#FAF9F7" />
              <Stop offset="100%" stopColor="#E4DFD8" />
            </LinearGradient>
            <LinearGradient id={soleId} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#EFECE7" />
              <Stop offset="100%" stopColor="#D6D1C9" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="164" cy="186" rx="112" ry="13" fill={contactShadow} />
          <Path
            d="M58 148 C58 124, 72 92, 92 84 C104 79, 114 96, 134 98 C154 100, 170 84, 186 92 C214 108, 242 122, 266 130 C276 134, 280 144, 276 154 L58 154 Z"
            fill={`url(#${upperId})`}
            stroke="#C8C2B9"
            strokeWidth="1.5"
          />
          <Path d="M72 132 C108 134, 152 126, 204 134" stroke="#CFC9C0" strokeWidth="1.5" fill="none" />
          <Path d="M168 96 L180 112" stroke="#9B968E" strokeWidth="2.5" strokeLinecap="round" />
          <Path d="M180 102 L192 118" stroke="#9B968E" strokeWidth="2.5" strokeLinecap="round" />
          <Path d="M192 108 L204 124" stroke="#9B968E" strokeWidth="2.5" strokeLinecap="round" />
          <Path d="M62 110 C72 108, 78 114, 78 124 L60 128 Z" fill={LIME_ACCENT} />
          <Path
            d="M54 154 H278 C280 166, 272 176, 258 176 H66 C56 176, 52 166, 54 154 Z"
            fill={`url(#${soleId})`}
            stroke="#C4BEB5"
            strokeWidth="1.5"
          />
          <Line x1="68" y1="165" x2="262" y2="165" stroke="#BDB7AE" strokeWidth="1" />
        </Svg>
      );
    }
  }
}
