import React from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

export type BuyerIconName =
  | 'cart-plus'
  | 'truck'
  | 'receipt'
  | 'bookmark-check'
  | 'award'
  | 'minus'
  | 'plus'
  | 'bell'
  | 'pin-key'
  | 'info'
  | 'calendar'
  | 'map-pin'
  | 'phone'
  | 'tag'
  | 'wallet';

export interface BuyerIconProps {
  readonly name: BuyerIconName;
  readonly size?: number;
  readonly color: string;
  readonly testID?: string;
}

const ICON_PATHS: Record<BuyerIconName, string> = {
  'cart-plus': 'M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.7a2 2 0 0 0 1.9-1.4L22 8H7M10 21h.01M18 21h.01M14 9v5M11.5 11.5h5',
  truck: 'M2.5 6h12v11h-12zM14.5 10h4l3 3v4h-7zM6.5 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM18.5 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  receipt: 'M5 3 7 4.5 9 3l2 1.5L13 3l2 1.5L17 3l2 1.5L21 3v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L9 21l-2-1.5L5 21zM9 9h8M9 13h6M9 17h4',
  'bookmark-check': 'M6 3h12v18l-6-4-6 4zM9 10.5l2 2 4-4',
  award: 'M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12ZM8.2 14.2 7 22l5-2.5 5 2.5-1.2-7.8',
  minus: 'M5 12h14',
  plus: 'M12 5v14M5 12h14',
  bell: 'M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4',
  'pin-key': 'M12 22s7-6.3 7-13a7 7 0 1 0-14 0c0 6.7 7 13 7 13ZM9.7 9a2.3 2.3 0 1 0 4.6 0 2.3 2.3 0 0 0-4.6 0ZM14 9h5M17 9v2',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM12 11v6M12 7h.01',
  calendar: 'M4 5h16v16H4zM8 3v4M16 3v4M4 10h16M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01',
  'map-pin': 'M12 22s7-6.3 7-13a7 7 0 1 0-14 0c0 6.7 7 13 7 13ZM9 9a3 3 0 1 0 6 0 3 3 0 0 0-6 0Z',
  phone: 'M6.6 3.5h3l1.4 3.8-1.9 1.5a12.4 12.4 0 0 0 6.1 6.1l1.5-1.9 3.8 1.4v3a2 2 0 0 1-2.2 2A15.8 15.8 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z',
  tag: 'M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3.5 13.5V4.5h9l8.1 8.1a2 2 0 0 1 0 .8ZM8.5 8.5h.01',
  wallet: 'M3.5 7.5A2.5 2.5 0 0 1 6 5h12.5a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2.5 2.5 0 0 1-2.5-2.5v-9ZM16 12h4.5',
};

export function BuyerIcon({
  name,
  size = 20,
  color,
  testID,
}: BuyerIconProps): React.JSX.Element {
  return (
    <Svg
      testID={testID}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      style={styles.icon}
    >
      <Path
        d={ICON_PATHS[name]}
        stroke={color}
        strokeWidth={1.85}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({ icon: { flexShrink: 0 } });
