import type { ReactNode } from 'react';
import React, { useEffect, useRef, useState } from 'react';
import type { ImageSourcePropType, LayoutChangeEvent, StyleProp, TextStyle, ViewStyle } from 'react-native';
import {
  Animated,
  Image,
  Keyboard,
  Platform,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';
import audioImg from '../../../assets/products/audifonos-pro-x-stage.webp';
import controlImg from '../../../assets/products/control-gaming-stage.webp';
import laptopImg from '../../../assets/products/laptop-z15.webp';
import phoneImg from '../../../assets/products/smartphone-nova.webp';
import watchImg from '../../../assets/products/smartwatch-minimal.webp';
import { NATIVE_DRIVER } from '../../theme/motion';
import { useTheme } from '../../theme/ThemeContext';
import { ZenvuMark } from '../brand/ZenvuLogo';

/** Recortes de la vitrina y el área opaca de cada uno dentro de su lienzo de 720x540. */
export const AUTH_STAGE_ART = {
  audio: { source: audioImg, left: 143, top: 8, right: 576, bottom: 478 },
  watch: { source: watchImg, left: 224, top: 10, right: 494, bottom: 520 },
  phone: { source: phoneImg, left: 241, top: 12, right: 476, bottom: 519 },
  control: { source: controlImg, left: 15, top: 45, right: 703, bottom: 486 },
  laptop: { source: laptopImg, left: 51, top: 8, right: 668, bottom: 523 },
} as const;

export type AuthStageArtId = keyof typeof AUTH_STAGE_ART;

const ART_CANVAS = { width: 720, height: 540 } as const;
/** Por debajo de este alto la vitrina se retira y queda scroll normal */
export const AUTH_STAGE_MIN_HEIGHT = 130;
const COUNTER_OVERLAP = 20;
const MARK_SINK = 16;
const MAX_OBJECT_WIDTH = 360;

export function useKeyboardOpen(): boolean {
  const [open, setOpen] = useState<boolean>(false);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const show = Keyboard.addListener(showEvent, () => setOpen(true));
    const hide = Keyboard.addListener(hideEvent, () => setOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  return open;
}

/**
 * Motivos por los que la vitrina se retira:
 * - `forScroll` (teclado abierto o texto >= 150%): el mostrador ocupa el alto y hay scroll normal.
 * - `forContrast`: sin Z, foto ni sombra; el titular sube y las acciones quedan abajo.
 */
export function useAuthStageRetirement(): {
  readonly forScroll: boolean;
  readonly forContrast: boolean;
} {
  const { accessibility, isHighContrast } = useTheme();
  const { fontScale } = useWindowDimensions();
  const keyboardOpen = useKeyboardOpen();
  const largeText = accessibility.fontScaleMultiplier >= 1.5 || fontScale >= 1.5;

  return {
    forScroll: keyboardOpen || largeText,
    forContrast: isHighContrast,
  };
}

export interface AuthHeadingProps {
  readonly children: ReactNode;
  readonly testID?: string;
  readonly style?: StyleProp<TextStyle>;
  /** `canvas`: 32/36 de las pantallas sin mostrador (P03, P03A) */
  readonly variant?: 'stage' | 'canvas';
}

/** Único `h1` móvil de Auth: 34/38 (28/32 en 320px, 40/46 en alto contraste). */
export function AuthHeading({
  children,
  testID,
  style,
  variant = 'stage',
}: AuthHeadingProps): React.JSX.Element {
  const { colors, typography, accessibility, isHighContrast } = useTheme();
  const { width } = useWindowDimensions();
  const narrow = width < 360;
  const canvas = variant === 'canvas';
  const base = isHighContrast ? 40 : narrow ? 28 : canvas ? 32 : 34;
  const ratio = (isHighContrast ? 46 : narrow ? 32 : canvas ? 36 : 38) / base;
  // Con texto grande, tope según el ancho para no partir palabras como "contraseña"
  const size = Math.min(base * accessibility.fontScaleMultiplier, (width - 40) / 6);

  return (
    <Text
      testID={testID}
      role={Platform.OS === 'web' ? 'heading' : undefined}
      aria-level={Platform.OS === 'web' ? 1 : undefined}
      accessibilityRole="header"
      style={[
        typography.pageTitle,
        styles.heading,
        {
          color: colors.textPrimary,
          fontSize: size,
          lineHeight: Math.round(size * ratio),
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

export interface AuthStageProps {
  /** Recorte protagonista. Sin él la vitrina muestra solo la Z (vacío, error) */
  readonly art?: AuthStageArtId;
  /** Marca central sobre la Z (p. ej. check de éxito) */
  readonly emblem?: ReactNode;
  /** Píxeles que el recorte sale por el borde derecho (negativo = margen) */
  readonly bleedRight?: number;
  /** Fracción máxima del ancho que puede ocupar el recorte */
  readonly maxWidthRatio?: number;
  readonly tiltDeg?: number;
  readonly children?: ReactNode | ((artVisible: boolean) => ReactNode);
  readonly style?: StyleProp<ViewStyle>;
  readonly testID?: string;
}

/**
 * La vitrina: una Z gigante del mismo material del mostrador que sale de él y sostiene un
 * recorte apoyado 20px sobre la hoja. Absorbe el alto libre; es 100% decorativa.
 */
export function AuthStage({
  art,
  emblem,
  bleedRight = 0,
  maxWidthRatio = 0.92,
  tiltDeg = 0,
  children,
  style,
  testID,
}: AuthStageProps): React.JSX.Element {
  const { colors, isDark, reduceMotion } = useTheme();
  const { forScroll, forContrast } = useAuthStageRetirement();
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const rise = useRef(new Animated.Value(reduceMotion ? 0 : 16)).current;

  useEffect(() => {
    if (reduceMotion) {
      rise.setValue(0);
      return undefined;
    }
    const anim = Animated.spring(rise, {
      toValue: 0,
      damping: 22,
      stiffness: 220,
      mass: 1,
      delay: 60,
      useNativeDriver: NATIVE_DRIVER,
    });
    anim.start();
    return () => anim.stop();
  }, [reduceMotion, rise]);

  const retired = forScroll || forContrast;
  const tooShort = size !== null && size.height < AUTH_STAGE_MIN_HEIGHT;
  const showShowcase = !retired && !tooShort;
  const artVisible = showShowcase && size !== null;

  const handleLayout = (event: LayoutChangeEvent): void => {
    const { width, height } = event.nativeEvent.layout;
    setSize((prev) =>
      prev && prev.width === width && prev.height === height
        ? prev
        : { width, height },
    );
  };

  let showcase: React.JSX.Element | null = null;
  if (artVisible) {
    const { width, height } = size;
    const markSize = height * 1.05;
    const cutout = art ? AUTH_STAGE_ART[art] : null;
    let product: React.JSX.Element | null = null;

    if (cutout) {
      const boxW = cutout.right - cutout.left;
      const boxH = cutout.bottom - cutout.top;
      const tiltRad = (Math.abs(tiltDeg) * Math.PI) / 180;
      const tiltedH = boxH * Math.cos(tiltRad) + boxW * Math.sin(tiltRad);
      const scale = Math.min(
        (height + COUNTER_OVERLAP - 8) / tiltedH,
        Math.min(MAX_OBJECT_WIDTH, width * maxWidthRatio) / boxW,
      );
      const objectW = boxW * scale;
      const objectLeft = width + bleedRight - objectW;
      const contactY = height + COUNTER_OVERLAP;
      const shadowW = objectW * 0.86;

      product = (
        <>
          <Svg
            width={shadowW}
            height={26}
            style={{
              position: 'absolute',
              left: objectLeft + (objectW - shadowW) / 2,
              top: contactY - 15,
            }}
          >
            <Defs>
              <RadialGradient id="authStageShadow" cx="50%" cy="50%" rx="50%" ry="50%">
                <Stop offset="0" stopColor="#000000" stopOpacity={isDark ? 0.62 : 0.28} />
                <Stop offset="1" stopColor="#000000" stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Ellipse cx={shadowW / 2} cy={13} rx={shadowW / 2} ry={13} fill="url(#authStageShadow)" />
          </Svg>
          <Animated.View
            style={{
              position: 'absolute',
              left: objectLeft - cutout.left * scale,
              top: contactY - ((boxH + tiltedH) / 2 + cutout.top) * scale,
              width: ART_CANVAS.width * scale,
              height: ART_CANVAS.height * scale,
              transform: [{ translateY: rise }, { rotate: `${tiltDeg}deg` }],
            }}
          >
            <Image
              alt=""
              source={cutout.source as ImageSourcePropType}
              resizeMode="contain"
              fadeDuration={0}
              style={styles.fill}
            />
          </Animated.View>
        </>
      );
    }

    showcase = (
      <>
        <View
          style={{
            position: 'absolute',
            left: -markSize * 0.2,
            // La base de la Z (y = 448 en el viewBox 52..468) se hunde en el mostrador
            top: height + MARK_SINK - markSize * ((448 - 52) / 416),
          }}
        >
          <ZenvuMark size={markSize} color={colors.bgSheetSolid} />
        </View>
        {product}
        {emblem ? <View style={styles.emblem}>{emblem}</View> : null}
      </>
    );
  }

  return (
    <View
      onLayout={handleLayout}
      style={[
        styles.stage,
        forScroll ? styles.stageCollapsed : null,
        forContrast ? styles.stageContrast : null,
        style,
      ]}
    >
      {showShowcase ? (
        <View
          testID={testID}
          pointerEvents="none"
          accessible={false}
          aria-hidden
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={styles.showcase}
        >
          {showcase}
        </View>
      ) : null}
      {typeof children === 'function' ? children(artVisible) : children}
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { letterSpacing: -0.8 },
  stage: {
    flexGrow: 1,
    flexShrink: 0,
    minHeight: 0,
    width: '100%',
    justifyContent: 'flex-end',
    zIndex: 2,
  },
  stageCollapsed: { flexGrow: 0 },
  stageContrast: { justifyContent: 'flex-start' },
  // Recorta en horizontal (0 scroll lateral) y deja montar el recorte sobre el mostrador
  showcase: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: -(COUNTER_OVERLAP + 14),
    overflow: 'hidden',
  },
  fill: { width: '100%', height: '100%' },
  emblem: {
    ...StyleSheet.absoluteFillObject,
    bottom: COUNTER_OVERLAP + 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
