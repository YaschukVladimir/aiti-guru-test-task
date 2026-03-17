import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useDeferredValue, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getProducts } from '../api/products';
import { ProductModal } from '../components/ProductModal';
import { ProgressBar } from '../components/ProgressBar';
import { useAuth } from '../hooks/useAuth';
import type { Product, ProductFormValues, ProductsSort, SortField } from '../types/product';
import {
  buildLocalProduct,
  formatCurrency,
  formatNumber,
  getRatingClassName,
  loadProductsSort,
  matchesSearch,
  saveProductsSort,
  sortProducts,
} from '../utils/productHelpers';

const SORT_LABELS: Record<SortField, string> = {
  title: 'Наименование',
  brand: 'Вендор',
  price: 'Цена',
  rating: 'Рейтинг',
  stock: 'Остаток',
};

type ModalState =
  | { mode: 'add' }
  | { mode: 'edit'; product: Product };

export const Products = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { logout, session } = useAuth();
  const [searchValue, setSearchValue] = useState('');
  const [sort, setSort] = useState<ProductsSort>(() => loadProductsSort());
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [draftProducts, setDraftProducts] = useState<Product[]>([]);
  const [editedProducts, setEditedProducts] = useState<Record<number, Product>>({});
  const [modalState, setModalState] = useState<ModalState | null>(null);
  const deferredSearch = useDeferredValue(searchValue.trim());

  const productsQuery = useQuery({
    queryKey: ['products', deferredSearch],
    queryFn: () => getProducts(deferredSearch),
    staleTime: 60_000,
  });

  useEffect(() => {
    saveProductsSort(sort);
  }, [sort]);

  const handleLogout = () => {
    queryClient.clear();
    logout();
    navigate('/login', { replace: true });
  };

  const handleSort = (field: SortField) => {
    setSort((previousSort) => {
      if (previousSort.field === field) {
        return {
          field,
          direction: previousSort.direction === 'asc' ? 'desc' : 'asc',
        };
      }

      return {
        field,
        direction: field === 'price' || field === 'rating' ? 'desc' : 'asc',
      };
    });
  };

  const baseProducts = (productsQuery.data?.products ?? []).map(
    (product) => editedProducts[product.id] ?? product,
  );
  const visibleDraftProducts = draftProducts.filter((product) =>
    matchesSearch(product, deferredSearch),
  );
  const visibleProducts = sortProducts([...visibleDraftProducts, ...baseProducts], sort);
  const selectedCount = selectedIds.filter((productId) =>
    visibleProducts.some((product) => product.id === productId),
  ).length;

  const handleSelect = (productId: number) => {
    setSelectedIds((currentSelection) =>
      currentSelection.includes(productId)
        ? currentSelection.filter((id) => id !== productId)
        : [...currentSelection, productId],
    );
  };

  const handleSelectAll = () => {
    if (visibleProducts.length === 0) {
      return;
    }

    if (selectedCount === visibleProducts.length) {
      setSelectedIds((currentSelection) =>
        currentSelection.filter((id) => !visibleProducts.some((product) => product.id === id)),
      );
      return;
    }

    setSelectedIds((currentSelection) => {
      const nextSelection = new Set(currentSelection);
      visibleProducts.forEach((product) => nextSelection.add(product.id));
      return Array.from(nextSelection);
    });
  };

  const closeModal = () => setModalState(null);

  const handleProductSubmit = (values: ProductFormValues) => {
    const allKnownIds = [
      ...draftProducts.map((product) => product.id),
      ...Object.values(editedProducts).map((product) => product.id),
      ...(productsQuery.data?.products.map((product) => product.id) ?? []),
    ];
    const nextProductId = (allKnownIds.length ? Math.max(...allKnownIds) : 194) + 1;

    if (modalState?.mode === 'edit') {
      const updatedProduct = buildLocalProduct(values, modalState.product.id, modalState.product);

      setDraftProducts((currentDrafts) =>
        currentDrafts.map((product) => (product.id === updatedProduct.id ? updatedProduct : product)),
      );
      setEditedProducts((currentProducts) => ({
        ...currentProducts,
        [updatedProduct.id]: updatedProduct,
      }));
      toast.success('Изменения сохранены');
      closeModal();
      return;
    }

    const newProduct = buildLocalProduct(values, nextProductId);
    setDraftProducts((currentDrafts) => [newProduct, ...currentDrafts]);
    toast.success('Товар успешно добавлен');
    closeModal();
  };

  const renderSortIndicator = (field: SortField) => {
    if (sort.field !== field) {
      return <span className="sort-indicator sort-indicator--idle">↕</span>;
    }

    return <span className="sort-indicator">{sort.direction === 'asc' ? '↑' : '↓'}</span>;
  };

  return (
    <main className="products-shell">
      <section className="products-card">
        <div className="products-card__header">
          <div>
            <p className="eyebrow">Каталог товаров</p>
            <h1>Товары</h1>
            <p className="products-subtitle">
              {session?.user.firstName ? `${session.user.firstName}, ` : ''}
              здесь можно искать, сортировать и локально редактировать позиции из DummyJSON.
            </p>
          </div>

          <div className="products-card__actions">
            <div className="user-badge">
              {session?.user.image ? (
                <img src={session.user.image} alt={session.user.firstName} />
              ) : null}
              <div>
                <strong>
                  {session?.user.firstName} {session?.user.lastName}
                </strong>
                <span>{session?.user.email}</span>
              </div>
            </div>

            <button type="button" className="secondary-button" onClick={handleLogout}>
              Выйти
            </button>
          </div>
        </div>

        <div className="toolbar">
          <label className="search-field">
            <span className="sr-only">Поиск товаров</span>
            <input
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder="Поиск по названию, вендору или артикулу"
            />
          </label>

          <div className="toolbar-meta">
            <div className="toolbar-note">
              <span>{visibleProducts.length}</span>
              <p>товаров в списке</p>
            </div>
            <div className="toolbar-note">
              <span>{SORT_LABELS[sort.field]}</span>
              <p>сортировка {sort.direction === 'asc' ? 'по возрастанию' : 'по убыванию'}</p>
            </div>
            <button
              type="button"
              className="primary-button"
              onClick={() => setModalState({ mode: 'add' })}
            >
              Добавить
            </button>
          </div>
        </div>

        <ProgressBar active={productsQuery.isLoading || productsQuery.isFetching} />

        {productsQuery.isError ? (
          <div className="error-banner">
            Не удалось загрузить товары. Проверьте соединение и попробуйте обновить страницу.
          </div>
        ) : null}

        <div className="table-shell">
          <table className="products-table">
            <thead>
              <tr>
                <th className="checkbox-cell">
                  <input
                    type="checkbox"
                    checked={visibleProducts.length > 0 && selectedCount === visibleProducts.length}
                    onChange={handleSelectAll}
                    aria-label="Выбрать все товары"
                  />
                </th>
                <th>
                  <button type="button" className="sort-button" onClick={() => handleSort('title')}>
                    Наименование {renderSortIndicator('title')}
                  </button>
                </th>
                <th>
                  <button type="button" className="sort-button" onClick={() => handleSort('price')}>
                    Цена {renderSortIndicator('price')}
                  </button>
                </th>
                <th>
                  <button type="button" className="sort-button" onClick={() => handleSort('brand')}>
                    Вендор {renderSortIndicator('brand')}
                  </button>
                </th>
                <th>Артикул</th>
                <th>
                  <button type="button" className="sort-button" onClick={() => handleSort('rating')}>
                    Рейтинг {renderSortIndicator('rating')}
                  </button>
                </th>
                <th>
                  <button type="button" className="sort-button" onClick={() => handleSort('stock')}>
                    Остаток {renderSortIndicator('stock')}
                  </button>
                </th>
                <th>Действия</th>
              </tr>
            </thead>

            <tbody>
              {visibleProducts.map((product) => (
                <tr key={product.id}>
                  <td className="checkbox-cell">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(product.id)}
                      onChange={() => handleSelect(product.id)}
                      aria-label={`Выбрать ${product.title}`}
                    />
                  </td>
                  <td>
                    <div className="product-cell">
                      <div className="product-cell__thumb">
                        {product.thumbnail ? (
                          <img src={product.thumbnail} alt={product.title} />
                        ) : (
                          <span>{product.title.slice(0, 1)}</span>
                        )}
                      </div>
                      <div>
                        <strong>{product.title}</strong>
                        <span>{product.category}</span>
                      </div>
                    </div>
                  </td>
                  <td>{formatCurrency(product.price)}</td>
                  <td>{product.brand}</td>
                  <td>{product.sku}</td>
                  <td>
                    <span className={getRatingClassName(product.rating)}>
                      {formatNumber(product.rating)}
                    </span>
                  </td>
                  <td>{product.stock}</td>
                  <td>
                    <button
                      type="button"
                      className="row-action"
                      onClick={() => setModalState({ mode: 'edit', product })}
                    >
                      Изменить
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!productsQuery.isLoading && visibleProducts.length === 0 ? (
            <div className="empty-state">
              <h2>Ничего не найдено</h2>
              <p>Попробуйте изменить поисковый запрос или добавьте новую позицию вручную.</p>
            </div>
          ) : null}
        </div>
      </section>

      {modalState ? (
        <ProductModal
          mode={modalState.mode}
          product={modalState.mode === 'edit' ? modalState.product : undefined}
          onClose={closeModal}
          onSubmit={handleProductSubmit}
        />
      ) : null}
    </main>
  );
};
