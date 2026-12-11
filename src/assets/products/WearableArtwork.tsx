import React from 'react';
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
import { PRIMITIVE_COLORS } from '../../theme/tokens';

const LIME_ACCENT = PRIMITIVE_COLORS.lime[500];

export type WearableArtworkId =
  | 'smartwatch-minimal'
  | 'smartphone-nova'
  | 'tablet-studio'
  | 'cargador-gan';

export interface WearableArtworkProps {
  readonly artwork: WearableArtworkId;
  readonly preserveAspectRatio: string;
  readonly contactShadow: string;
  readonly gradId: (name: string) => string;
}

export function WearableArtwork({
  artwork,
  preserveAspectRatio,
  contactShadow,
  gradId,
}: WearableArtworkProps): React.JSX.Element {
  switch (artwork) {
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
            stroke={LIME_ACCENT}
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
          <Line x1="160" y1="120" x2="160" y2="104" stroke="#F4F4F2" strokeWidth="2.6" strokeLinecap="round" />
          <Line x1="160" y1="120" x2="173" y2="127" stroke={LIME_ACCENT} strokeWidth="2.4" strokeLinecap="round" />
          <Circle cx="160" cy="120" r="3" fill="#F4F4F2" />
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
          <Path d="M110 156 C132 128, 160 144, 186 106 L186 198 L110 198 Z" fill={LIME_ACCENT} opacity="0.34" />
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
          <Rect x="158" y="74" width="74" height="16" rx="4" fill={LIME_ACCENT} opacity="0.85" />
          <Rect x="158" y="98" width="58" height="8" rx="3" fill="#A6A7A2" opacity="0.55" />
          <Rect x="158" y="112" width="46" height="8" rx="3" fill="#A6A7A2" opacity="0.35" />
          <Rect x="78" y="128" width="154" height="32" rx="6" fill="#22251F" />
          <G transform="rotate(-24 236 146)">
            <Rect x="188" y="142" width="106" height="8" rx="4" fill="#E6E3DD" stroke="#9B978F" strokeWidth="1" />
            <Rect x="210" y="142" width="10" height="8" fill={LIME_ACCENT} />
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
          <Rect x="191" y="136" width="10" height="16" rx="4" fill="#2B2D29" stroke={LIME_ACCENT} strokeWidth="1.4" />
          <Circle cx="136" cy="90" r="3" fill={LIME_ACCENT} />
          <Rect x="132" y="144" width="32" height="6" rx="3" fill="#464843" />
        </Svg>
      );
    }
  }
}
