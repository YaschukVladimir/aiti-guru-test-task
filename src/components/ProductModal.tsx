import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import type { Product, ProductFormValues } from '../types/product';

const productSchema = z.object({
  title: z.string().trim().min(1, 'Укажите наименование'),
  price: z.number().positive('Цена должна быть больше 0'),
  brand: z.string().trim().min(1, 'Укажите вендора'),
  sku: z.string().trim().min(1, 'Укажите артикул'),
  rating: z.number().min(0, 'Рейтинг не может быть меньше 0').max(5, 'Максимум 5'),
  stock: z.number().int('Количество должно быть целым').min(0, 'Количество не может быть отрицательным'),
});

type ProductModalProps = {
  mode: 'add' | 'edit';
  product?: Product;
  onClose: () => void;
  onSubmit: (values: ProductFormValues) => void;
};

const getDefaultValues = (product?: Product): ProductFormValues => ({
  title: product?.title ?? '',
  price: product?.price ?? 0,
  brand: product?.brand ?? '',
  sku: product?.sku ?? '',
  rating: product?.rating ?? 0,
  stock: product?.stock ?? 0,
});

export const ProductModal = ({ mode, product, onClose, onSubmit }: ProductModalProps) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: getDefaultValues(product),
  });

  useEffect(() => {
    reset(getDefaultValues(product));
  }, [product, reset]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <p className="eyebrow">Каталог</p>
            <h2 id="product-modal-title">
              {mode === 'add' ? 'Добавить товар' : 'Редактировать товар'}
            </h2>
          </div>
          <button type="button" className="ghost-button" onClick={onClose}>
            Закрыть
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit(onSubmit)}>
          <label className="field">
            <span>Наименование</span>
            <input {...register('title')} placeholder="Например, Apple AirPods Max" />
            {errors.title ? <small>{errors.title.message}</small> : null}
          </label>

          <div className="field-grid">
            <label className="field">
              <span>Цена</span>
              <input {...register('price', { valueAsNumber: true })} type="number" min="0" step="0.01" />
              {errors.price ? <small>{errors.price.message}</small> : null}
            </label>

            <label className="field">
              <span>Вендор</span>
              <input {...register('brand')} placeholder="Apple" />
              {errors.brand ? <small>{errors.brand.message}</small> : null}
            </label>
          </div>

          <div className="field-grid">
            <label className="field">
              <span>Артикул</span>
              <input {...register('sku')} placeholder="SKU-100500" />
              {errors.sku ? <small>{errors.sku.message}</small> : null}
            </label>

            <label className="field">
              <span>Рейтинг</span>
              <input
                {...register('rating', { valueAsNumber: true })}
                type="number"
                min="0"
                max="5"
                step="0.1"
              />
              {errors.rating ? <small>{errors.rating.message}</small> : null}
            </label>
          </div>

          <label className="field">
            <span>Остаток</span>
            <input {...register('stock', { valueAsNumber: true })} type="number" min="0" step="1" />
            {errors.stock ? <small>{errors.stock.message}</small> : null}
          </label>

          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onClose}>
              Отмена
            </button>
            <button type="submit" className="primary-button" disabled={isSubmitting}>
              {mode === 'add' ? 'Сохранить товар' : 'Сохранить изменения'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
