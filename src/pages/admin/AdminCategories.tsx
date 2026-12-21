import { useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi';
import type { Category } from '@/types';
import { useAppDispatch } from '@/store/hooks';
import { deleteCategory } from '@/store/slices/categorySlice';
import { useCatalog } from '@/hooks/useCatalog';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatDate } from '@/utils/format';
import { AdminPageHeader, IconButton, Panel, Table, TableEmpty } from '@/components/admin/AdminUI';
import CategoryFormModal from '@/components/admin/CategoryFormModal';
import Button from '@/components/common/Button';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import ProductImage from '@/components/common/ProductImage';

const AdminCategories = () => {
  useDocumentTitle('Manage categories');
  const dispatch = useAppDispatch();
  const { products, categories } = useCatalog();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [deletePending, setDeletePending] = useState(false);

  const counts = useMemo(
    () => products.reduce<Record<string, number>>((acc, p) => ({ ...acc, [p.category]: (acc[p.category] ?? 0) + 1 }), {}),
    [products],
  );

  const openForm = (category: Category | null) => {
    setEditing(category);
    setFormOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeletePending(true);
    try {
      await dispatch(deleteCategory(deleting._id)).unwrap();
      toast.success(`"${deleting.name}" deleted`);
      setDeleting(null);
    } catch (message) {
      toast.error(String(message));
    } finally {
      setDeletePending(false);
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Categories"
        subtitle="Categories appear in the navigation, shop filters and home page automatically."
        action={
          <Button icon={<FiPlus size={16} />} onClick={() => openForm(null)}>
            Add category
          </Button>
        }
      />
      <Panel>
        <Table head={['Category', 'Slug', 'Products', 'Updated', '']}>
          {categories.length === 0 ? (
            <TableEmpty colSpan={5} message="No categories yet." />
          ) : (
            categories.map((c) => (
              <tr key={c._id} className="hover:bg-gray-50">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <ProductImage src={c.image} alt="" className="h-10 w-14 shrink-0 rounded" />
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900">{c.name}</p>
                      <p className="max-w-xs truncate text-xs text-gray-500">{c.description}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3 font-mono text-xs text-gray-500">{c.slug}</td>
                <td className="px-5 py-3 text-gray-700">{counts[c._id] ?? 0}</td>
                <td className="px-5 py-3 text-gray-500">{formatDate(c.updatedAt)}</td>
                <td className="px-5 py-3">
                  <div className="flex justify-end gap-1">
                    <IconButton label={`Edit ${c.name}`} onClick={() => openForm(c)}>
                      <FiEdit2 size={15} />
                    </IconButton>
                    <IconButton label={`Delete ${c.name}`} onClick={() => setDeleting(c)} danger>
                      <FiTrash2 size={15} />
                    </IconButton>
                  </div>
                </td>
              </tr>
            ))
          )}
        </Table>
      </Panel>

      <CategoryFormModal open={formOpen} category={editing} onClose={() => setFormOpen(false)} />
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete category"
        message={
          deleting && counts[deleting._id]
            ? `"${deleting.name}" still has ${counts[deleting._id]} product(s). Move or delete them first.`
            : `Are you sure you want to delete "${deleting?.name}"?`
        }
        loading={deletePending}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
};

export default AdminCategories;
