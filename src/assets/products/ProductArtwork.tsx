import React, { useId } from 'react';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';
import type { ProductArtworkId } from '../../types/domain';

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
  const pedestalTop = isDark ? '#323430' : '#D5CFC8';
  const pedestalFront = isDark ? '#252723' : '#C3BCB4';
  const pedestalSide = isDark ? '#1D1F1C' : '#B5AEA5';
  const heroBgStart = isDark ? '#262824' : '#ECE8E3';
  const heroBgEnd = isDark ? '#1B1C19' : '#D7D1CA';

  switch (artwork) {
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
              <Stop offset="55%" stopColor="#9CC722" stopOpacity="0.92" />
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
          <Circle cx="226" cy="182" r="2.2" fill="#9CC722" />
        </Svg>
      );
    }

    case 'smartwatch-minimal': {
      const strapId = gradId('watchStrap');
      const caseId = gradId('watchCase');
      return (
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 320 240"
          preserveAspectRatio={preserveAspectRatio}
        >
          <Defs>
            <LinearGradient id={strapId} x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0%" stopColor="#1B1C19" />
              <Stop offset="50%" stopColor="#323430" />
              <Stop offset="100%" stopColor="#181917" />
            </LinearGradient>
            <LinearGradient id={caseId} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor="#4F524C" />
              <Stop offset="100%" stopColor="#1D1E1B" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="160" cy="212" rx="54" ry="10" fill={contactShadow} />
          <Path d="M132 24 H188 L184 74 H136 Z" fill={`url(#${strapId})`} />
          <Path d="M136 166 H184 L188 210 H132 Z" fill={`url(#${strapId})`} />
          <Rect x="206" y="102" width="8" height="22" rx="4" fill="#5A5D57" />
          <Rect
            x="114"
            y="66"
            width="92"
            height="108"
            rx="24"
            fill={`url(#${caseId})`}
            stroke="#656861"
            strokeWidth="2"
          />
          <Rect x="122" y="74" width="76" height="92" rx="18" fill="#10110F" />
          <Circle cx="160" cy="120" r="27" stroke="#262824" strokeWidth="6" fill="none" />
          <Path
            d="M160 93 A27 27 0 1 1 137 134"
            stroke="#9CC722"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
          <Line x1="160" y1="120" x2="160" y2="104" stroke="#F4F4F2" strokeWidth="2.6" strokeLinecap="round" />
          <Line x1="160" y1="120" x2="173" y2="127" stroke="#9CC722" strokeWidth="2.4" strokeLinecap="round" />
          <Circle cx="160" cy="120" r="3" fill="#F4F4F2" />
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
          <Circle cx="216" cy="126" r="5" fill="#282A26" stroke="#9CC722" strokeWidth="1.5" />
          <Circle cx="202" cy="114" r="5" fill="#282A26" stroke="#62645E" strokeWidth="1.2" />
          <Rect x="148" y="96" width="24" height="5" rx="2.5" fill="#9CC722" />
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
          <Path d="M62 110 C72 108, 78 114, 78 124 L60 128 Z" fill="#9CC722" />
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

    case 'smartphone-nova': {
      const screenId = gradId('phoneScreen');
      return (
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 320 240"
          preserveAspectRatio={preserveAspectRatio}
        >
          <Defs>
            <LinearGradient id={screenId} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor="#1B2113" />
              <Stop offset="55%" stopColor="#2B3717" />
              <Stop offset="100%" stopColor="#141512" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="160" cy="212" rx="64" ry="10" fill={contactShadow} />
          <Rect x="166" y="42" width="72" height="154" rx="16" fill="#2A2C28" stroke="#4D504A" strokeWidth="1.5" />
          <Rect x="178" y="54" width="24" height="44" rx="8" fill="#1C1E1B" />
          <Circle cx="190" cy="66" r="6" fill="#0F100E" stroke="#575954" strokeWidth="1.5" />
          <Circle cx="190" cy="84" r="6" fill="#0F100E" stroke="#575954" strokeWidth="1.5" />
          <Rect x="104" y="30" width="88" height="174" rx="18" fill="#171816" stroke="#595B55" strokeWidth="2" />
          <Rect x="110" y="36" width="76" height="162" rx="13" fill={`url(#${screenId})`} />
          <Path d="M110 156 C132 128, 160 144, 186 106 L186 198 L110 198 Z" fill="#9CC722" opacity="0.34" />
          <Rect x="136" y="42" width="24" height="5" rx="2.5" fill="#0E0F0D" />
          <Rect x="134" y="190" width="28" height="3" rx="1.5" fill="#F4F4F2" opacity="0.65" />
        </Svg>
      );
    }

    case 'tablet-studio': {
      const screenId = gradId('tabScreen');
      return (
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 320 240"
          preserveAspectRatio={preserveAspectRatio}
        >
          <Defs>
            <LinearGradient id={screenId} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor="#1B1E17" />
              <Stop offset="100%" stopColor="#2B341C" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="156" cy="196" rx="108" ry="12" fill={contactShadow} />
          <Rect x="54" y="48" width="202" height="136" rx="14" fill="#1B1C19" stroke="#555752" strokeWidth="2" />
          <Rect x="64" y="58" width="182" height="116" rx="8" fill={`url(#${screenId})`} />
          <Rect x="78" y="74" width="72" height="44" rx="6" fill="#2E3622" />
          <Rect x="158" y="74" width="74" height="16" rx="4" fill="#9CC722" opacity="0.85" />
          <Rect x="158" y="98" width="58" height="8" rx="3" fill="#A6A7A2" opacity="0.55" />
          <Rect x="158" y="112" width="46" height="8" rx="3" fill="#A6A7A2" opacity="0.35" />
          <Rect x="78" y="128" width="154" height="32" rx="6" fill="#22251F" />
          <G transform="rotate(-24 236 146)">
            <Rect x="188" y="142" width="106" height="8" rx="4" fill="#E6E3DD" stroke="#9B978F" strokeWidth="1" />
            <Rect x="210" y="142" width="10" height="8" fill="#9CC722" />
            <Path d="M188 142 L178 146 L188 150 Z" fill="#3B3D39" />
          </G>
        </Svg>
      );
    }

    case 'cargador-gan': {
      const bodyId = gradId('ganBody');
      return (
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 320 240"
          preserveAspectRatio={preserveAspectRatio}
        >
          <Defs>
            <LinearGradient id={bodyId} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor="#3B3D39" />
              <Stop offset="100%" stopColor="#1B1C19" />
            </LinearGradient>
          </Defs>
          <Ellipse cx="164" cy="196" rx="72" ry="12" fill={contactShadow} />
          <Rect x="92" y="102" width="22" height="8" rx="2" fill="#B5B7B1" />
          <Rect x="92" y="130" width="22" height="8" rx="2" fill="#B5B7B1" />
          <Rect x="112" y="64" width="104" height="112" rx="18" fill={`url(#${bodyId})`} stroke="#555752" strokeWidth="2" />
          <Rect x="184" y="72" width="24" height="96" rx="10" fill="#141513" />
          <Rect x="191" y="88" width="10" height="16" rx="4" fill="#2B2D29" stroke="#7A7D76" strokeWidth="1.2" />
          <Rect x="191" y="112" width="10" height="16" rx="4" fill="#2B2D29" stroke="#7A7D76" strokeWidth="1.2" />
          <Rect x="191" y="136" width="10" height="16" rx="4" fill="#2B2D29" stroke="#9CC722" strokeWidth="1.4" />
          <Circle cx="136" cy="90" r="3" fill="#9CC722" />
          <Rect x="132" y="144" width="32" height="6" rx="3" fill="#464843" />
        </Svg>
      );
    }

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
          <Circle cx="184" cy="130" r="2.2" fill="#9CC722" />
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
              <Stop offset="70%" stopColor="#9CC722" />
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
          <Circle cx="128" cy="100" r="18" stroke="#9CC722" strokeWidth="4.5" fill="none" />
          <Ellipse cx="218" cy="140" rx="44" ry="7" fill={contactShadow} />
          <Rect x="184" y="48" width="68" height="90" rx="14" fill="#1A1B18" stroke="#4D504A" strokeWidth="2" />
          <Circle cx="218" cy="84" r="18" fill="#2A2C28" stroke="#9CC722" strokeWidth="1.6" />
          <Circle cx="218" cy="118" r="10" fill="#2A2C28" stroke="#4E504B" strokeWidth="1.4" />
        </Svg>
      );
    }
  }
}
