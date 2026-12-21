import { useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { FiEdit2, FiPlus, FiStar, FiTrash2 } from 'react-icons/fi';
import type { Product } from '@/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectCategoryMap } from '@/store/selectors';
import { deleteProduct } from '@/store/slices/productSlice';
import { useCatalog } from '@/hooks/useCatalog';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { filterProducts } from '@/utils/productFilters';
import { formatPrice } from '@/utils/format';
import { AdminPageHeader, IconButton, Panel, SearchInput, Table, TableEmpty } from '@/components/admin/AdminUI';
import ProductFormModal from '@/components/admin/ProductFormModal';
import Button from '@/components/common/Button';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import ProductImage from '@/components/common/ProductImage';
import { PageLoader } from '@/components/common/Spinner';

const AdminProducts = () => {
  useDocumentTitle('Manage products');
  const dispatch = useAppDispatch();
  const { products, categories, loading } = useCatalog();
  const categoryMap = useAppSelector(selectCategoryMap);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [deletePending, setDeletePending] = useState(false);

  const visible = useMemo(() => filterProducts(products, { search, category: category || undefined }), [products, search, category]);

  const openForm = (product: Product | null) => {
    setEditing(product);
    setFormOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeletePending(true);
    try {
      await dispatch(deleteProduct(deleting._id)).unwrap();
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
        title="Products"
        subtitle={`${products.length} products in the catalogue`}
        action={
          <Button icon={<FiPlus size={16} />} onClick={() => openForm(null)} disabled={categories.length === 0}>
            Add product
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <SearchInput value={search} onChange={setSearch} placeholder="Search products…" />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
          className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm focus:border-accent focus:outline-none"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <PageLoader />
      ) : (
        <Panel>
          <Table head={['Product', 'Category', 'Price', 'Stock', 'Featured', '']}>
            {visible.length === 0 ? (
              <TableEmpty colSpan={6} message="No products match your filters." />
            ) : (
              visible.map((p) => (
                <tr key={p._id} className="hover:bg-gray-50">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <ProductImage src={p.images[0]} alt="" className="h-12 w-10 shrink-0 rounded" />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-gray-900">{p.name}</p>
                        <p className="text-xs text-gray-500">{p.sizes.join(' · ')}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-gray-700">{categoryMap[p.category]?.name ?? '—'}</td>
                  <td className="px-5 py-3 font-medium text-gray-900">{formatPrice(p.price)}</td>
                  <td className="px-5 py-3">
                    <span className={p.stock === 0 ? 'text-red-600' : p.stock < 15 ? 'text-amber-600' : 'text-gray-700'}>{p.stock}</span>
                  </td>
                  <td className="px-5 py-3">{p.isFeatured ? <FiStar className="text-accent" aria-label="Featured" /> : <span className="text-gray-300">—</span>}</td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1">
                      <IconButton label={`Edit ${p.name}`} onClick={() => openForm(p)}>
                        <FiEdit2 size={15} />
                      </IconButton>
                      <IconButton label={`Delete ${p.name}`} onClick={() => setDeleting(p)} danger>
                        <FiTrash2 size={15} />
                      </IconButton>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </Table>
        </Panel>
      )}

      <ProductFormModal open={formOpen} product={editing} onClose={() => setFormOpen(false)} />
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete product"
        message={`Are you sure you want to delete "${deleting?.name}"? This cannot be undone.`}
        loading={deletePending}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
};

export default AdminProducts;
