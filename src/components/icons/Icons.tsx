import React from 'react';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

export type IconName =
  | 'menu'
  | 'search'
  | 'sliders'
  | 'sun'
  | 'moon'
  | 'accessibility'
  | 'star'
  | 'heart'
  | 'heart-filled'
  | 'home'
  | 'grid'
  | 'bag'
  | 'bag-filled'
  | 'profile'
  | 'arrow-left'
  | 'arrow-right'
  | 'sparkle'
  | 'check'
  | 'alert'
  | 'wifi-off'
  | 'close'
  | 'clock'
  | 'laptop'
  | 'smartphone'
  | 'gamepad'
  | 'headphones'
  | 'watch'
  | 'accessories'
  | 'everyday'
  | 'shield'
  | 'package'
  | 'refresh'
  | 'chevron-down'
  | 'chevron-left'
  | 'chevron-right'
  | 'lock'
  | 'sort'
  | 'edit'
  | 'trash';

export interface IconProps {
  readonly name: IconName;
  readonly size?: number;
  readonly color: string;
  readonly strokeWidth?: number;
}

/** Set minimalista de iconos vectoriales propios (react-native-svg, sin paquetes monolíticos) */
export function Icon({
  name,
  size = 20,
  color,
  strokeWidth = 1.85,
}: IconProps): React.JSX.Element {
  switch (name) {
    case 'menu':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Line x1="4" y1="7" x2="20" y2="7" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Line x1="4" y1="12" x2="20" y2="12" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Line x1="4" y1="17" x2="20" y2="17" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
        </Svg>
      );

    case 'search':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="11" cy="11" r="6.5" stroke={color} strokeWidth={strokeWidth} />
          <Line x1="16" y1="16" x2="20.5" y2="20.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
        </Svg>
      );

    case 'sliders':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Line x1="4" y1="7" x2="20" y2="7" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Circle cx="9" cy="7" r="2" fill={color} />
          <Line x1="4" y1="12" x2="20" y2="12" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Circle cx="15" cy="12" r="2" fill={color} />
          <Line x1="4" y1="17" x2="20" y2="17" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Circle cx="10" cy="17" r="2" fill={color} />
        </Svg>
      );

    case 'sun':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="4" fill={color} />
          <Line x1="12" y1="3" x2="12" y2="5.2" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Line x1="12" y1="18.8" x2="12" y2="21" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Line x1="3" y1="12" x2="5.2" y2="12" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Line x1="18.8" y1="12" x2="21" y2="12" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Line x1="5.6" y1="5.6" x2="7.2" y2="7.2" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Line x1="16.8" y1="16.8" x2="18.4" y2="18.4" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Line x1="18.4" y1="5.6" x2="16.8" y2="7.2" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Line x1="7.2" y1="16.8" x2="5.6" y2="18.4" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
        </Svg>
      );

    case 'moon':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10Z"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'accessibility':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="5.5" r="1.9" fill={color} />
          <Path
            d="M5.5 9.2 C8.5 10.2, 15.5 10.2, 18.5 9.2"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <Line x1="12" y1="10" x2="12" y2="14.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Line x1="12" y1="14.2" x2="8.8" y2="19.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Line x1="12" y1="14.2" x2="15.2" y2="19.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
        </Svg>
      );

    case 'star':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 3.2 L14.6 8.5 L20.4 9.3 L16.2 13.4 L17.2 19.2 L12 16.4 L6.8 19.2 L7.8 13.4 L3.6 9.3 L9.4 8.5 Z"
            fill={color}
          />
        </Svg>
      );

    case 'heart':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 20.2 C12 20.2 4.2 15.1 4.2 9.4 C4.2 6.6 6.4 4.5 9 4.5 C10.6 4.5 11.5 5.4 12 6.4 C12.5 5.4 13.4 4.5 15 4.5 C17.6 4.5 19.8 6.6 19.8 9.4 C19.8 15.1 12 20.2 12 20.2 Z"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'heart-filled':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 20.2 C12 20.2 4.2 15.1 4.2 9.4 C4.2 6.6 6.4 4.5 9 4.5 C10.6 4.5 11.5 5.4 12 6.4 C12.5 5.4 13.4 4.5 15 4.5 C17.6 4.5 19.8 6.6 19.8 9.4 C19.8 15.1 12 20.2 12 20.2 Z"
            fill={color}
            stroke={color}
            strokeWidth={1.2}
          />
        </Svg>
      );

    case 'home':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4.5 10.8 L12 4.5 L19.5 10.8 V19 A1.5 1.5 0 0 1 18 20.5 H14.5 V15 H9.5 V20.5 H6 A1.5 1.5 0 0 1 4.5 19 Z"
            fill={color}
          />
        </Svg>
      );

    case 'grid':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect x="4.5" y="4.5" width="6.2" height="6.2" rx="1.6" fill={color} />
          <Rect x="13.3" y="4.5" width="6.2" height="6.2" rx="1.6" fill={color} />
          <Rect x="4.5" y="13.3" width="6.2" height="6.2" rx="1.6" fill={color} />
          <Rect x="13.3" y="13.3" width="6.2" height="6.2" rx="1.6" fill={color} />
        </Svg>
      );

    case 'bag':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M6.2 8.5 H17.8 L18.8 19 A1.6 1.6 0 0 1 17.2 20.6 H6.8 A1.6 1.6 0 0 1 5.2 19 Z"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <Path
            d="M9 8.5 V6.8 A3 3 0 0 1 15 6.8 V8.5"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'bag-filled':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M9 8.4 V6.8 A3 3 0 0 1 15 6.8 V8.4"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <Path
            d="M5.8 8.4 H18.2 L19.2 18.8 A2 2 0 0 1 17.2 21 H6.8 A2 2 0 0 1 4.8 18.8 Z"
            fill={color}
          />
        </Svg>
      );

    case 'profile':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="8.2" r="3.6" fill={color} />
          <Path
            d="M5.2 19.6 C5.8 15.8 8.4 14 12 14 C15.6 14 18.2 15.8 18.8 19.6"
            fill={color}
          />
        </Svg>
      );

    case 'arrow-left':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Line x1="19" y1="12" x2="5.5" y2="12" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Path d="M11 6.5 L5.5 12 L11 17.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'arrow-right':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Line x1="5" y1="12" x2="18.5" y2="12" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Path d="M13 6.5 L18.5 12 L13 17.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'sparkle':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 3 L13.8 9.2 L20 11 L13.8 12.8 L12 19 L10.2 12.8 L4 11 L10.2 9.2 Z"
            fill={color}
          />
          <Circle cx="18.5" cy="5.5" r="1.3" fill={color} />
        </Svg>
      );

    case 'check':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M5 12.5 L9.8 17.2 L19 7.5"
            stroke={color}
            strokeWidth={strokeWidth + 0.3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'alert':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="8.8" stroke={color} strokeWidth={strokeWidth} />
          <Line x1="12" y1="8" x2="12" y2="12.8" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Circle cx="12" cy="16.2" r="1.1" fill={color} />
        </Svg>
      );

    case 'wifi-off':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M4.5 9.2 A11 11 0 0 1 19.5 9.2" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Path d="M7.8 13 A6.5 6.5 0 0 1 16.2 13" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Circle cx="12" cy="17.2" r="1.4" fill={color} />
          <Line x1="4" y1="4" x2="20" y2="20" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
        </Svg>
      );

    case 'close':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Line x1="6.5" y1="6.5" x2="17.5" y2="17.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Line x1="17.5" y1="6.5" x2="6.5" y2="17.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
        </Svg>
      );

    case 'clock':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="8.5" stroke={color} strokeWidth={strokeWidth} />
          <Path d="M12 7.5 V12 L15.2 13.8" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'laptop':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect x="5" y="5.5" width="14" height="10" rx="1.8" stroke={color} strokeWidth={strokeWidth} />
          <Line x1="3" y1="18.2" x2="21" y2="18.2" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
        </Svg>
      );

    case 'smartphone':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect x="7.2" y="3.5" width="9.6" height="17" rx="2.2" stroke={color} strokeWidth={strokeWidth} />
          <Line x1="10.8" y1="17.4" x2="13.2" y2="17.4" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
        </Svg>
      );

    case 'gamepad':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M6.8 8.5 H17.2 C19.2 8.5 20.6 10.2 20.8 12.6 L21 15.8 C21.1 17.2 19.8 18 18.7 17.3 L16.2 15.6 H7.8 L5.3 17.3 C4.2 18 2.9 17.2 3 15.8 L3.2 12.6 C3.4 10.2 4.8 8.5 6.8 8.5 Z"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <Line x1="7.5" y1="12" x2="10.5" y2="12" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Line x1="9" y1="10.5" x2="9" y2="13.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Circle cx="15.4" cy="11.2" r="0.9" fill={color} />
          <Circle cx="17.2" cy="12.8" r="0.9" fill={color} />
        </Svg>
      );

    case 'headphones':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M5 13 V11.5 A7 7 0 0 1 19 11.5 V13" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Rect x="4" y="13" width="3.5" height="6" rx="1.6" stroke={color} strokeWidth={strokeWidth} />
          <Rect x="16.5" y="13" width="3.5" height="6" rx="1.6" stroke={color} strokeWidth={strokeWidth} />
        </Svg>
      );

    case 'watch':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect x="7.2" y="6.2" width="9.6" height="11.6" rx="2.8" stroke={color} strokeWidth={strokeWidth} />
          <Path d="M9.6 6.2 L10.2 3.2 H13.8 L14.4 6.2" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
          <Path d="M9.6 17.8 L10.2 20.8 H13.8 L14.4 17.8" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
          <Line x1="18.2" y1="9.6" x2="18.2" y2="12.2" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Path d="M12 9.4 V12 L13.8 13.2" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'accessories':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Line x1="9.5" y1="3.8" x2="9.5" y2="7.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Line x1="14.5" y1="3.8" x2="14.5" y2="7.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Path
            d="M7 7.5 H17 V11.2 C17 13.8 14.8 15.8 12 15.8 C9.2 15.8 7 13.8 7 11.2 Z"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <Path d="M12 15.8 V18.5 C12 19.8 13 20.6 14.3 20.6 H16.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
        </Svg>
      );

    case 'everyday':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect x="5" y="5" width="14" height="14" rx="3.5" stroke={color} strokeWidth={strokeWidth} />
          <Path d="M9 12 L11.2 14.2 L15.5 9.8" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'edit':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M5 19 L6 15 L16 5 L19 8 L9 18 Z M14 7 L17 10" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'trash':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M5 7 H19 M10 7 V5 H14 V7 M7 7 L8 19 H16 L17 7" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'shield':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 3.5 L19 6.5 V11.8 C19 16.2 16 19.2 12 20.6 C8 19.2 5 16.2 5 11.8 V6.5 Z"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <Path d="M9.2 12 L11.2 14 L15 10" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'package':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M12 3.5 L19.5 7.5 V16.5 L12 20.5 L4.5 16.5 V7.5 Z" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
          <Path d="M4.5 7.5 L12 11.5 L19.5 7.5" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
          <Line x1="12" y1="11.5" x2="12" y2="20.5" stroke={color} strokeWidth={strokeWidth} />
        </Svg>
      );

    case 'refresh':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M19.2 11 A7.4 7.4 0 1 0 17.4 17.2" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Path d="M19.5 5.5 V11 H14" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'chevron-down':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M6.5 9.5 L12 15 L17.5 9.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'chevron-left':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M14.5 6.5 L9 12 L14.5 17.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'chevron-right':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path d="M9.5 6.5 L15 12 L9.5 17.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'lock':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect x="5.5" y="10.5" width="13" height="9.5" rx="2.2" stroke={color} strokeWidth={strokeWidth} />
          <Path d="M8.5 10.5 V7.8 A3.5 3.5 0 0 1 15.5 7.8 V10.5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
        </Svg>
      );

    case 'sort':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Line x1="4.5" y1="7" x2="15.5" y2="7" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Line x1="4.5" y1="12" x2="12.5" y2="12" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Line x1="4.5" y1="17" x2="9.5" y2="17" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Path d="M17.5 8.5 V17.5 M15 15 L17.5 17.5 L20 15" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );
  }
}
