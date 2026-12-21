import { useEffect, useState, type FormEvent } from 'react';
import { toast } from 'react-toastify';
import type { Category, CategoryInput } from '@/types';
import { useAppDispatch } from '@/store/hooks';
import { createCategory, updateCategory } from '@/store/slices/categorySlice';
import type { FieldErrors } from '@/utils/validators';
import { hasErrors } from '@/utils/validators';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { Input, Textarea } from '../common/FormField';
import ProductImage from '../common/ProductImage';

interface CategoryFormModalProps {
  open: boolean;
  category: Category | null;
  onClose: () => void;
}

const toForm = (c: Category | null): CategoryInput => ({ name: c?.name ?? '', description: c?.description ?? '', image: c?.image ?? '' });

const CategoryFormModal = ({ open, category, onClose }: CategoryFormModalProps) => {
  const dispatch = useAppDispatch();
  const [values, setValues] = useState<CategoryInput>(toForm(category));
  const [errors, setErrors] = useState<FieldErrors<CategoryInput>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setValues(toForm(category));
      setErrors({});
    }
  }, [open, category]);

  const set = (key: keyof CategoryInput, value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation: FieldErrors<CategoryInput> = {};
    if (values.name.trim().length < 2) validation.name = 'Name must be at least 2 characters';
    if (!values.description.trim()) validation.description = 'Description is required';
    if (!/^https?:\/\//.test(values.image.trim())) validation.image = 'Enter a valid image URL (http/https)';
    setErrors(validation);
    if (hasErrors(validation)) return;

    const payload = { name: values.name.trim(), description: values.description.trim(), image: values.image.trim() };
    setSaving(true);
    try {
      if (category) {
        await dispatch(updateCategory({ id: category._id, changes: payload })).unwrap();
        toast.success('Category updated');
      } else {
        await dispatch(createCategory(payload)).unwrap();
        toast.success('Category created');
      }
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
      title={category ? 'Edit category' : 'Add category'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="category-form" loading={saving}>
            {category ? 'Save changes' : 'Create category'}
          </Button>
        </>
      }
    >
      <form id="category-form" onSubmit={onSubmit} noValidate className="space-y-5">
        <Input label="Name" name="name" value={values.name} onChange={(e) => set('name', e.target.value)} error={errors.name} placeholder="e.g. Jackets" />
        <Textarea
          label="Description"
          name="description"
          rows={2}
          value={values.description}
          onChange={(e) => set('description', e.target.value)}
          error={errors.description}
        />
        <Input label="Image URL" name="image" value={values.image} onChange={(e) => set('image', e.target.value)} error={errors.image} placeholder="https://…" />
        {values.image && <ProductImage src={values.image} alt="Preview" className="aspect-[4/3] w-40 rounded-md" />}
      </form>
    </Modal>
  );
};

export default CategoryFormModal;
