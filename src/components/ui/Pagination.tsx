import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { getWebFocusRingStyle } from '../../theme/focus';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING, TOUCH_TARGETS } from '../../theme/tokens';
import { Button } from './Button';
import { ChoiceChips } from './FormParts';

export const PAGE_SIZES = ['10', '25', '50'] as const;
export type PageSize = (typeof PAGE_SIZES)[number];

export function paginate<T>(items: readonly T[], page: number, pageSize: number): { readonly rows: readonly T[]; readonly page: number; readonly pageCount: number } {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(Math.max(1, page), pageCount);
  return { rows: items.slice((safePage - 1) * pageSize, safePage * pageSize), page: safePage, pageCount };
}

/** Páginas visibles: todas si son pocas; si no, primera, última y las vecinas. */
function visiblePages(page: number, pageCount: number): readonly (number | 'gap')[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1);
  const pages = new Set([1, pageCount, page - 1, page, page + 1].filter((p) => p >= 1 && p <= pageCount));
  const sorted = [...pages].sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i && p - (sorted[i - 1] ?? p) > 1 ? ['gap' as const, p] : [p]));
}

export interface PaginationProps {
  readonly total: number;
  readonly page: number;
  readonly pageSize: PageSize;
  readonly itemLabel: string;
  readonly onPageChange: (page: number) => void;
  readonly onPageSizeChange: (size: PageSize) => void;
  readonly testID: string;
}

export function Pagination({ total, page, pageSize, itemLabel, onPageChange, onPageSizeChange, testID }: PaginationProps): React.JSX.Element {
  const { colors, typography, components, isHighContrast } = useTheme();
  const [focused, setFocused] = useState<number | null>(null);
  const size = Number(pageSize);
  const pageCount = Math.max(1, Math.ceil(total / size));
  const from = total ? (page - 1) * size + 1 : 0;
  const to = Math.min(total, page * size);
  // Con una sola página bastan el conteo y nada más
  const needsControls = total > Number(PAGE_SIZES[0]);

  return (
    <View testID={testID} style={styles.wrap}>
      <Text
        testID={`${testID}-count`}
        aria-live="polite"
        style={[typography.micro, { color: colors.textSecondary }]}
      >
        {total ? `Mostrando ${from}–${to} de ${total} ${itemLabel}` : `Sin ${itemLabel}`}
      </Text>
      {needsControls ? (
        <>
          <View role={Platform.OS === 'web' ? 'navigation' : undefined} accessibilityLabel={`Páginas de ${itemLabel}`} style={styles.pager}>
            <Button testID={`${testID}-previous`} variant="secondary" label="Anterior" disabled={page <= 1} onPress={() => onPageChange(page - 1)} />
            {pageCount > 1 ? visiblePages(page, pageCount).map((p, i) => (p === 'gap' ? (
              <Text key={`gap-${i}`} style={[typography.micro, { color: colors.textSecondary }]}>…</Text>
            ) : (
              <Pressable
                key={p}
                testID={`${testID}-page-${p}`}
                accessibilityRole="button"
                accessibilityLabel={`Página ${p}`}
                {...(Platform.OS === 'web' && p === page ? ({ 'aria-current': 'page' } as object) : null)}
                onPress={() => onPageChange(p)}
                onFocus={() => setFocused(p)}
                onBlur={() => setFocused(null)}
                style={[
                  styles.pageButton,
                  {
                    backgroundColor: p === page ? (isHighContrast ? colors.accentBg : colors.bgAccentSoft) : colors.bgSubtle,
                    borderColor: p === page ? colors.accentIcon : colors.divider,
                    borderWidth: p === page ? 1.5 : components.borderWidth,
                  },
                  getWebFocusRingStyle(focused === p, colors.focusRing),
                ]}
              >
                <Text style={[typography.micro, { color: p === page && isHighContrast ? colors.accentOnBg : colors.textPrimary, fontWeight: p === page ? '700' : '500' }]}>{p}</Text>
              </Pressable>
            ))) : null}
            <Button testID={`${testID}-next`} variant="secondary" label="Siguiente" disabled={page >= pageCount} onPress={() => onPageChange(page + 1)} />
          </View>
          <ChoiceChips testID={`${testID}-size`} label="Por página" options={PAGE_SIZES.map((id) => ({ id, label: id }))} value={pageSize} onChange={onPageSizeChange} />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: SPACING[2] },
  pager: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: SPACING[1] },
  pageButton: { minWidth: TOUCH_TARGETS.min, minHeight: TOUCH_TARGETS.min, paddingHorizontal: 10, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center' },
});
