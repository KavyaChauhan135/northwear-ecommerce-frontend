import type { OrderStatus } from '@/types';

const STYLES: Record<OrderStatus, string> = {
  pending: 'bg-gray-100 text-gray-700',
  processing: 'bg-blue-50 text-blue-700',
  shipped: 'bg-indigo-50 text-indigo-700',
  delivered: 'bg-green-50 text-green-700',
  cancelled: 'bg-red-50 text-red-700',
};

const StatusBadge = ({ status }: { status: OrderStatus }) => (
  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${STYLES[status]}`}>{status}</span>
);

export default StatusBadge;
