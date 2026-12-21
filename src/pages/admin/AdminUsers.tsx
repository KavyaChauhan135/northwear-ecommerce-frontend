import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { FiTrash2 } from 'react-icons/fi';
import type { User, UserRole } from '@/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectCurrentUser } from '@/store/selectors';
import { deleteUser, fetchUsers, updateUser } from '@/store/slices/userSlice';
import { useDebounce } from '@/hooks/useDebounce';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatDate, fullName } from '@/utils/format';
import { AdminPageHeader, IconButton, Panel, SearchInput, Table, TableEmpty } from '@/components/admin/AdminUI';
import Avatar from '@/components/common/Avatar';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import Pagination from '@/components/common/Pagination';
import { PageLoader } from '@/components/common/Spinner';

const AdminUsers = () => {
  useDocumentTitle('Manage users');
  const dispatch = useAppDispatch();
  const me = useAppSelector(selectCurrentUser);
  const { items: users, pagination, status } = useAppSelector((s) => s.users);
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState<User | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const debouncedSearch = useDebounce(search.trim());
  // The page belongs to the current search: a new search starts on page 1.
  const [pageState, setPageState] = useState({ search: '', page: 1 });
  const page = pageState.search === debouncedSearch ? pageState.page : 1;

  useEffect(() => {
    dispatch(fetchUsers({ search: debouncedSearch || undefined, page, limit: 20 }));
  }, [dispatch, debouncedSearch, page]);

  const change = async (user: User, changes: { role?: UserRole; isActive?: boolean }, message: string) => {
    try {
      await dispatch(updateUser({ id: user._id, changes })).unwrap();
      toast.success(message);
    } catch (error) {
      toast.error(String(error));
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeletePending(true);
    try {
      await dispatch(deleteUser(deleting._id)).unwrap();
      toast.success(`${fullName(deleting)} deleted`);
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
        title="Users"
        subtitle={`${pagination?.total ?? users.length} ${debouncedSearch ? 'matching accounts' : 'registered accounts'}`}
      />
      <div className="mb-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Search by name or email…" />
      </div>

      {status === 'loading' && users.length === 0 ? (
        <PageLoader />
      ) : (
        <Panel>
          <Table head={['User', 'Role', 'Status', 'Joined', '']}>
            {users.length === 0 ? (
              <TableEmpty colSpan={5} message="No users found." />
            ) : (
              users.map((u) => {
                const isMe = u._id === me?._id;
                return (
                  <tr key={u._id} className="hover:bg-gray-50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={u.firstName} />
                        <div className="min-w-0">
                          <p className="font-medium text-gray-900">
                            {fullName(u)} {isMe && <span className="text-xs font-normal text-gray-400">(you)</span>}
                          </p>
                          <p className="text-xs text-gray-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <select
                        value={u.role}
                        disabled={isMe}
                        onChange={(e) => change(u, { role: e.target.value as UserRole }, `${u.firstName} is now ${e.target.value}`)}
                        aria-label="Role"
                        className="h-8 rounded-md border border-gray-300 bg-white px-2 text-xs capitalize focus:border-accent focus:outline-none disabled:bg-gray-50 disabled:text-gray-400"
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="px-5 py-3">
                      <button
                        disabled={isMe}
                        onClick={() => change(u, { isActive: !u.isActive }, `${u.firstName} ${u.isActive ? 'deactivated' : 'activated'}`)}
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium disabled:cursor-not-allowed ${
                          u.isActive ? 'bg-green-50 text-green-700 hover:bg-green-100' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                        }`}
                        title={isMe ? undefined : u.isActive ? 'Click to deactivate' : 'Click to activate'}
                      >
                        {u.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-5 py-3 text-gray-500">{formatDate(u.createdAt)}</td>
                    <td className="px-5 py-3 text-right">
                      {!isMe && (
                        <IconButton label={`Delete ${fullName(u)}`} onClick={() => setDeleting(u)} danger>
                          <FiTrash2 size={15} />
                        </IconButton>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </Table>
        </Panel>
      )}
      <Pagination
        pagination={pagination}
        onPageChange={(next) => setPageState({ search: debouncedSearch, page: next })}
        disabled={status === 'loading'}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete user"
        message={`Delete ${deleting ? fullName(deleting) : ''}'s account? This cannot be undone.`}
        loading={deletePending}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
};

export default AdminUsers;
