import React from 'react';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

export type AuthIconName =
  | 'eye'
  | 'eye-off'
  | 'mail'
  | 'store'
  | 'user'
  | 'key'
  | 'user-check'
  | 'lock'
  | 'google'
  | 'apple'
  | 'facebook'
  | 'shield-check';

const AUTH_ICON_NAMES: ReadonlySet<string> = new Set<AuthIconName>([
  'eye', 'eye-off', 'mail', 'store', 'user', 'key',
  'user-check', 'lock', 'google', 'apple', 'facebook', 'shield-check',
]);

export function isAuthIconName(value: unknown): value is AuthIconName {
  return typeof value === 'string' && AUTH_ICON_NAMES.has(value);
}

export interface AuthIconProps {
  readonly name: AuthIconName;
  readonly size?: number;
  readonly color: string;
  readonly strokeWidth?: number;
}

/**
 * Set mínimo de íconos vectoriales exclusivos del dominio Auth (react-native-svg).
 * Mantiene `src/components/icons/Icons.tsx` (Fase 3) intacto y sin inflar el bundle.
 */
export function AuthIcon({
  name,
  size = 20,
  color,
  strokeWidth = 1.85,
}: AuthIconProps): React.JSX.Element {
  switch (name) {
    case 'eye':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M2.2 12C3.9 7.9 7.6 5.5 12 5.5C16.4 5.5 20.1 7.9 21.8 12C20.1 16.1 16.4 18.5 12 18.5C7.6 18.5 3.9 16.1 2.2 12Z"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Circle
            cx="12"
            cy="12"
            r="3"
            stroke={color}
            strokeWidth={strokeWidth}
          />
        </Svg>
      );

    case 'eye-off':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M10.6 5.7A9.6 9.6 0 0 1 12 5.5C16.4 5.5 20.1 7.9 21.8 12A13.5 13.5 0 0 1 19 16.2"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M14.1 14.1A3 3 0 0 1 9.9 9.9"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M6.4 7.4A13.4 13.4 0 0 0 2.2 12C3.9 16.1 7.6 18.5 12 18.5C13.8 18.5 15.4 18.1 16.9 17.3"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Line
            x1="3"
            y1="3"
            x2="21"
            y2="21"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'mail':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect
            x="3"
            y="5"
            width="18"
            height="14"
            rx="2.5"
            stroke={color}
            strokeWidth={strokeWidth}
          />
          <Path
            d="M4 7L12 13L20 7"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'store':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M3.5 9.5L5.2 4.5H18.8L20.5 9.5"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M3.5 9.5C3.5 11.2 4.8 12.2 6.3 12.2C7.8 12.2 9.1 11.2 9.1 9.5C9.1 11.2 10.4 12.2 12 12.2C13.6 12.2 14.9 11.2 14.9 9.5C14.9 11.2 16.2 12.2 17.7 12.2C19.2 12.2 20.5 11.2 20.5 9.5"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M5 12.2V19.5H19V12.2"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M9.5 19.5V15.2H14.5V19.5"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'user':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle
            cx="12"
            cy="8"
            r="3.6"
            stroke={color}
            strokeWidth={strokeWidth}
          />
          <Path
            d="M5 19.5C5.8 16.1 8.4 14.4 12 14.4C15.6 14.4 18.2 16.1 19 19.5"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'key':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle
            cx="8.5"
            cy="15.5"
            r="4.5"
            stroke={color}
            strokeWidth={strokeWidth}
          />
          <Path
            d="M11.8 12.2L19.5 4.5M17 7L19.5 9.5M14.5 9.5L16.5 11.5"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'user-check':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle
            cx="9.5"
            cy="8"
            r="3.5"
            stroke={color}
            strokeWidth={strokeWidth}
          />
          <Path
            d="M3.5 19.5C4.2 16.2 6.5 14.5 9.5 14.5C12.5 14.5 14.8 16.2 15.5 19.5"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <Path
            d="M16 11.5L17.8 13.3L21.5 9.5"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'lock':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Rect
            x="5"
            y="11"
            width="14"
            height="9.5"
            rx="2.5"
            stroke={color}
            strokeWidth={strokeWidth}
          />
          <Path
            d="M8.5 11V8C8.5 6.1 10.1 4.5 12 4.5C13.9 4.5 15.5 6.1 15.5 8V11"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'shield-check':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 3.2L19 6V11.8C19 16.2 16 19.5 12 20.8C8 19.5 5 16.2 5 11.8V6L12 3.2Z"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M9 12.2L11.1 14.3L15.3 10.1"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );

    case 'google':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M20.4 12.2C20.4 11.5 20.3 10.9 20.2 10.3H12V13.8H16.7C16.5 14.9 15.9 15.9 14.9 16.5V18.8H17.8C19.5 17.2 20.4 14.9 20.4 12.2Z"
            fill={color}
          />
          <Path
            d="M12 20.8C14.4 20.8 16.4 20 17.8 18.8L14.9 16.5C14.1 17 13.1 17.4 12 17.4C9.7 17.4 7.8 15.9 7.1 13.8H4.1V16.1C5.6 19 8.6 20.8 12 20.8Z"
            fill={color}
            fillOpacity={0.82}
          />
          <Path
            d="M7.1 13.8C6.9 13.2 6.8 12.6 6.8 12C6.8 11.4 6.9 10.8 7.1 10.2V7.9H4.1C3.5 9.1 3.2 10.5 3.2 12C3.2 13.5 3.5 14.9 4.1 16.1L7.1 13.8Z"
            fill={color}
            fillOpacity={0.68}
          />
          <Path
            d="M12 6.6C13.3 6.6 14.5 7 15.4 7.9L17.9 5.4C16.4 4 14.4 3.2 12 3.2C8.6 3.2 5.6 5 4.1 7.9L7.1 10.2C7.8 8.1 9.7 6.6 12 6.6Z"
            fill={color}
          />
        </Svg>
      );

    case 'apple':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M15.8 4.2C15.1 5 13.9 5.7 12.7 5.6C12.6 4.4 13.2 3.2 13.9 2.5C14.6 1.7 15.8 1.2 16.9 1.1C17 2.3 16.5 3.4 15.8 4.2Z"
            fill={color}
          />
          <Path
            d="M19.5 16.5C19 17.6 18.4 18.6 17.5 19.6C16.7 20.5 15.9 21.3 14.8 21.3C13.7 21.3 13.3 20.6 12 20.6C10.7 20.6 10.3 21.3 9.2 21.3C8.1 21.3 7.3 20.4 6.5 19.5C4.8 17.4 3.6 13.6 5.3 10.8C6.1 9.4 7.6 8.5 9.1 8.5C10.3 8.5 11.2 9.2 12 9.2C12.8 9.2 14 8.4 15.4 8.5C16 8.5 17.6 8.8 18.7 10.3C18.6 10.4 16.7 11.5 16.7 13.9C16.7 16.7 19.2 17.6 19.5 16.5Z"
            fill={color}
          />
        </Svg>
      );

    case 'facebook':
    default:
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M13.5 21V13.2H16.2L16.6 10.1H13.5V8.1C13.5 7.2 13.8 6.6 15.1 6.6H16.7V3.8C16.4 3.8 15.4 3.7 14.2 3.7C11.8 3.7 10.2 5.2 10.2 7.8V10.1H7.5V13.2H10.2V21H13.5Z"
            fill={color}
          />
        </Svg>
      );
  }
}
