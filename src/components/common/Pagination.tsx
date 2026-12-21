import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import type { Pagination as PaginationInfo } from '@/types';
import Button from './Button';

interface PaginationProps {
  pagination: PaginationInfo | null;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

/** Previous / next controls. Renders nothing when everything fits on one page. */
const Pagination = ({ pagination, onPageChange, disabled }: PaginationProps) => {
  if (!pagination || pagination.pages <= 1) return null;
  const { page, pages } = pagination;
  return (
    <nav className="mt-10 flex items-center justify-center gap-3" aria-label="Pagination">
      <Button
        variant="secondary"
        size="sm"
        icon={<FiChevronLeft size={14} />}
        disabled={disabled || page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </Button>
      <span className="text-sm text-gray-500">
        Page <span className="font-medium text-gray-900">{page}</span> of {pages}
      </span>
      <Button variant="secondary" size="sm" disabled={disabled || page >= pages} onClick={() => onPageChange(page + 1)}>
        Next <FiChevronRight size={14} />
      </Button>
    </nav>
  );
};

export default Pagination;
