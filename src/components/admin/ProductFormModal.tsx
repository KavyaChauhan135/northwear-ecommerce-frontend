import { useEffect, useState, type FormEvent } from 'react';
import { toast } from 'react-toastify';
import type { Product, ProductColor, ProductInput, Size } from '@/types';
import { SIZES } from '@/types';
import { COLOR_PRESETS } from '@/constants';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectCategories } from '@/store/selectors';
import { createProduct, updateProduct } from '@/store/slices/productSlice';
import { fetchCategories } from '@/store/slices/categorySlice';
import type { FieldErrors } from '@/utils/validators';
import { hasErrors } from '@/utils/validators';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { FieldWrapper, Input, Select, Textarea } from '../common/FormField';

interface ProductFormModalProps {
  open: boolean;
  product: Product | null;
  onClose: () => void;
}

interface FormValues {
  name: string;
  description: string;
  price: string;
  originalPrice: string;
  category: string;
  stock: string;
  images: string;
  sizes: Size[];
  colors: ProductColor[];
  isFeatured: boolean;
}

const toForm = (product: Product | null, defaultCategory: string): FormValues => ({
  name: product?.name ?? '',
  description: product?.description ?? '',
  price: product ? String(product.price) : '',
  originalPrice: product?.originalPrice ? String(product.originalPrice) : '',
  category: product?.category ?? defaultCategory,
  stock: product ? String(product.stock) : '',
  images: product?.images.join('\n') ?? '',
  sizes: product?.sizes ?? ['S', 'M', 'L', 'XL'],
  colors: product?.colors ?? [],
  isFeatured: product?.isFeatured ?? false,
});

const validate = (v: FormValues) => {
  const e: FieldErrors<FormValues> = {};
  if (v.name.trim().length < 3) e.name = 'Name must be at least 3 characters';
  if (v.description.trim().length < 10) e.description = 'Description must be at least 10 characters';
  if (!(Number(v.price) > 0)) e.price = 'Enter a valid price';
  if (v.originalPrice && Number(v.originalPrice) <= Number(v.price)) e.originalPrice = 'Must be greater than the price';
  if (!v.category) e.category = 'Select a category';
  if (v.stock === '' || !Number.isInteger(Number(v.stock)) || Number(v.stock) < 0) e.stock = 'Enter a whole number (0 or more)';
  if (v.sizes.length === 0) e.sizes = 'Select at least one size';
  if (v.colors.length === 0) e.colors = 'Select at least one colour';
  if (!v.images.trim()) e.images = 'Add at least one image URL';
  return e;
};

const ProductFormModal = ({ open, product, onClose }: ProductFormModalProps) => {
  const dispatch = useAppDispatch();
  const categories = useAppSelector(selectCategories);
  const [values, setValues] = useState<FormValues>(() => toForm(product, categories[0]?._id ?? ''));
  const [errors, setErrors] = useState<FieldErrors<FormValues>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setValues(toForm(product, categories[0]?._id ?? ''));
      setErrors({});
    }
  }, [open, product, categories]);

  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const toggleSize = (size: Size) =>
    set('sizes', values.sizes.includes(size) ? values.sizes.filter((s) => s !== size) : SIZES.filter((s) => s === size || values.sizes.includes(s)));

  const toggleColor = (color: ProductColor) =>
    set('colors', values.colors.some((c) => c.name === color.name) ? values.colors.filter((c) => c.name !== color.name) : [...values.colors, color]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validate(values);
    setErrors(validation);
    if (hasErrors(validation)) return;

    const payload: ProductInput = {
      name: values.name.trim(),
      description: values.description.trim(),
      price: Number(values.price),
      originalPrice: values.originalPrice ? Number(values.originalPrice) : null,
      category: values.category,
      stock: Number(values.stock),
      images: values.images.split('\n').map((s) => s.trim()).filter(Boolean),
      sizes: values.sizes,
      colors: values.colors,
      isFeatured: values.isFeatured,
    };

    setSaving(true);
    try {
      if (product) {
        await dispatch(updateProduct({ id: product._id, changes: payload })).unwrap();
        toast.success('Product updated');
      } else {
        await dispatch(createProduct(payload)).unwrap();
        toast.success('Product created');
      }
      dispatch(fetchCategories()); // refresh product counts
      onClose();
    } catch (message) {
      toast.error(String(message));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={product ? 'Edit product' : 'Add product'}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="product-form" loading={saving}>
            {product ? 'Save changes' : 'Create product'}
          </Button>
        </>
      }
    >
      <form id="product-form" onSubmit={onSubmit} noValidate className="space-y-5">
        <Input label="Name" name="name" value={values.name} onChange={(e) => set('name', e.target.value)} error={errors.name} />
        <Textarea
          label="Description"
          name="description"
          rows={3}
          value={values.description}
          onChange={(e) => set('description', e.target.value)}
          error={errors.description}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Price (₹)" name="price" type="number" min={0} value={values.price} onChange={(e) => set('price', e.target.value)} error={errors.price} />
          <Input
            label="Original price (₹)"
            name="originalPrice"
            type="number"
            min={0}
            value={values.originalPrice}
            onChange={(e) => set('originalPrice', e.target.value)}
            error={errors.originalPrice}
            hint="Optional — shows a discount"
          />
          <Select label="Category" name="category" value={values.category} onChange={(e) => set('category', e.target.value)} error={errors.category}>
            <option value="">Select a category</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Input label="Stock" name="stock" type="number" min={0} value={values.stock} onChange={(e) => set('stock', e.target.value)} error={errors.stock} />
        </div>

        <FieldWrapper label="Sizes" error={errors.sizes}>
          <div className="flex flex-wrap gap-2">
            {SIZES.map((size) => {
              const active = values.sizes.includes(size);
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => toggleSize(size)}
                  aria-pressed={active}
                  className={`h-9 min-w-11 rounded-md border px-3 text-sm font-medium ${
                    active ? 'border-gray-900 bg-gray-900 text-white' : 'border-gray-300 text-gray-700 hover:border-gray-900'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </FieldWrapper>

        <FieldWrapper label="Colours" error={errors.colors}>
          <div className="flex flex-wrap gap-2">
            {COLOR_PRESETS.map((color) => {
              const active = values.colors.some((c) => c.name === color.name);
              return (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => toggleColor({ ...color })}
                  aria-pressed={active}
                  className={`flex h-9 items-center gap-2 rounded-md border px-3 text-sm ${
                    active ? 'border-gray-900 bg-gray-50 font-medium text-gray-900' : 'border-gray-300 text-gray-600 hover:border-gray-900'
                  }`}
                >
                  <span className="h-4 w-4 rounded-full border border-gray-300" style={{ backgroundColor: color.hex }} />
                  {color.name}
                </button>
              );
            })}
          </div>
        </FieldWrapper>

        <Textarea
          label="Image URLs"
          name="images"
          rows={3}
          value={values.images}
          onChange={(e) => set('images', e.target.value)}
          error={errors.images}
          hint="One URL per line. The first image is the main image."
          className="font-mono text-xs"
        />

        <label className="flex items-center gap-3 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={values.isFeatured}
            onChange={(e) => set('isFeatured', e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 accent-gray-900"
          />
          Show in featured products on the home page
        </label>
      </form>
    </Modal>
  );
};

export default ProductFormModal;
