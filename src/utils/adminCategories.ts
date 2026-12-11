import type { AdminCategory } from '../types/admin';

export function childrenOf(categories: readonly AdminCategory[], parentId: string | null): readonly AdminCategory[] {
  return categories.filter((item) => item.parentId === parentId);
}

/** Productos de la categoría y de sus subcategorías. */
export function totalProducts(categories: readonly AdminCategory[], category: AdminCategory): number {
  return childrenOf(categories, category.id).reduce((sum, child) => sum + child.products, category.products);
}

export function productsLabel(count: number): string {
  if (count === 0) return 'Sin productos';
  return count === 1 ? '1 producto' : `${count} productos`;
}
