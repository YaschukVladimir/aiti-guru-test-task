import { apiClient } from './client';
import type { Product, ProductsResponse } from '../types/product';

type RawProduct = {
  id: number;
  title?: string;
  brand?: string;
  sku?: string;
  category?: string;
  price?: number;
  rating?: number;
  stock?: number;
  thumbnail?: string;
  description?: string;
};

type RawProductsResponse = {
  products: RawProduct[];
  total: number;
  skip: number;
  limit: number;
};

const normalizeProduct = (product: RawProduct): Product => ({
  id: product.id,
  title: product.title ?? 'Без названия',
  brand: product.brand ?? 'Не указан',
  sku: product.sku ?? `SKU-${product.id}`,
  category: product.category ?? 'uncategorized',
  price: product.price ?? 0,
  rating: product.rating ?? 0,
  stock: product.stock ?? 0,
  thumbnail: product.thumbnail ?? '',
  description: product.description ?? '',
});

export const getProducts = async (searchTerm: string): Promise<ProductsResponse> => {
  const endpoint = searchTerm ? '/products/search' : '/products';
  const params = searchTerm ? { q: searchTerm, limit: 0 } : { limit: 0 };
  const { data } = await apiClient.get<RawProductsResponse>(endpoint, { params });

  return {
    ...data,
    products: data.products.map(normalizeProduct),
  };
};
