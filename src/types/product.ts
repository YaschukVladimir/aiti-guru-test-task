export type Product = {
  id: number;
  title: string;
  brand: string;
  sku: string;
  category: string;
  price: number;
  rating: number;
  stock: number;
  thumbnail: string;
  description: string;
};

export type ProductsResponse = {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
};

export type SortField = 'title' | 'price' | 'brand' | 'rating' | 'stock';

export type SortDirection = 'asc' | 'desc';

export type ProductsSort = {
  field: SortField;
  direction: SortDirection;
};

export type ProductFormValues = {
  title: string;
  price: number;
  brand: string;
  sku: string;
  rating: number;
  stock: number;
};
