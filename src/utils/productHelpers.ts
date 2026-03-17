import type {
  Product,
  ProductFormValues,
  ProductsSort,
  SortField,
} from '../types/product';

const SORT_STORAGE_KEY = 'aiti-guru-products-sort';

const DEFAULT_SORT: ProductsSort = {
  field: 'title',
  direction: 'asc',
};

const formatters = {
  currency: new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }),
  number: new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: 2,
  }),
};

export const formatCurrency = (value: number): string => formatters.currency.format(value);

export const formatNumber = (value: number): string => formatters.number.format(value);

export const getRatingClassName = (rating: number): string =>
  rating < 3 ? 'rating-chip rating-chip--danger' : 'rating-chip';

export const matchesSearch = (product: Product, searchTerm: string): boolean => {
  if (!searchTerm) {
    return true;
  }

  const normalizedTerm = searchTerm.toLowerCase();
  return [product.title, product.brand, product.sku, product.category]
    .join(' ')
    .toLowerCase()
    .includes(normalizedTerm);
};

const readSortStorage = (): ProductsSort => {
  const rawValue = localStorage.getItem(SORT_STORAGE_KEY);

  if (!rawValue) {
    return DEFAULT_SORT;
  }

  try {
    const parsed = JSON.parse(rawValue) as ProductsSort;

    if (
      ['title', 'price', 'brand', 'rating', 'stock'].includes(parsed.field) &&
      ['asc', 'desc'].includes(parsed.direction)
    ) {
      return parsed;
    }
  } catch {
    localStorage.removeItem(SORT_STORAGE_KEY);
  }

  return DEFAULT_SORT;
};

export const loadProductsSort = (): ProductsSort => readSortStorage();

export const saveProductsSort = (sort: ProductsSort): void => {
  localStorage.setItem(SORT_STORAGE_KEY, JSON.stringify(sort));
};

const getComparableValue = (product: Product, field: SortField): number | string => product[field];

export const sortProducts = (products: Product[], sort: ProductsSort): Product[] =>
  [...products].sort((left, right) => {
    const leftValue = getComparableValue(left, sort.field);
    const rightValue = getComparableValue(right, sort.field);

    if (typeof leftValue === 'string' && typeof rightValue === 'string') {
      const comparison = leftValue.localeCompare(rightValue, 'ru', { sensitivity: 'base' });
      return sort.direction === 'asc' ? comparison : comparison * -1;
    }

    const comparison = Number(leftValue) - Number(rightValue);
    return sort.direction === 'asc' ? comparison : comparison * -1;
  });

export const buildLocalProduct = (
  values: ProductFormValues,
  productId: number,
  existingProduct?: Product,
): Product => ({
  id: existingProduct?.id ?? productId,
  title: values.title.trim(),
  price: values.price,
  brand: values.brand.trim(),
  sku: values.sku.trim(),
  rating: values.rating,
  stock: values.stock,
  category: existingProduct?.category ?? 'custom',
  description: existingProduct?.description ?? 'Товар создан локально в рамках тестового задания.',
  thumbnail:
    existingProduct?.thumbnail ??
    `https://dummyjson.com/image/300x180/f5f1ff/4f46e5?text=${encodeURIComponent(values.title.trim())}`,
});
