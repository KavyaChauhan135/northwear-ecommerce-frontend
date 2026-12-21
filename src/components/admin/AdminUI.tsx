import type { ReactNode } from "react";
import type { IconType } from "react-icons";

/** Small building blocks shared by the admin pages. */

export const AdminPageHeader = ({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
        {title}
      </h1>
      {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
    </div>
    {action}
  </div>
);

export const StatCard = ({
  label,
  value,
  icon: Icon,
  hint,
}: {
  label: string;
  value: string | number;
  icon: IconType;
  hint?: string;
}) => (
  <div className="rounded-lg border border-gray-200 bg-white p-5">
    <div className="flex items-center justify-between">
      <p className="text-sm text-gray-500">{label}</p>
      <span className="flex h-9 w-9 items-center justify-center rounded-md bg-accent-soft text-accent">
        <Icon size={16} />
      </span>
    </div>
    <p className="mt-3 text-2xl font-semibold text-gray-900">{value}</p>
    {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
  </div>
);

export const Panel = ({
  title,
  action,
  children,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
}) => (
  <section className="overflow-hidden rounded-lg border border-gray-200 bg-white">
    {title && (
      <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
        <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
        {action}
      </div>
    )}
    {children}
  </section>
);

/** Responsive table wrapper: scrolls horizontally on small screens. */
export const Table = ({
  head,
  children,
}: {
  head: string[];
  children: ReactNode;
}) => (
  <div className="overflow-x-auto">
    <table className="w-full min-w-160 text-left text-sm">
      <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
        <tr>
          {head.map((h, i) => (
            <th
              key={h || i}
              className={`px-5 py-3 font-medium ${i === head.length - 1 && !h ? "text-right" : ""}`}
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100">{children}</tbody>
    </table>
  </div>
);

export const IconButton = ({
  label,
  onClick,
  children,
  danger = false,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  danger?: boolean;
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    title={label}
    className={`rounded-md p-2 text-gray-500 transition-colors hover:bg-gray-100 ${danger ? "hover:text-red-600" : "hover:text-gray-900"}`}
  >
    {children}
  </button>
);

export const TableEmpty = ({
  colSpan,
  message,
}: {
  colSpan: number;
  message: string;
}) => (
  <tr>
    <td
      colSpan={colSpan}
      className="px-5 py-12 text-center text-sm text-gray-500"
    >
      {message}
    </td>
  </tr>
);

export const SearchInput = ({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) => (
  <input
    type="search"
    value={value}
    onChange={(e) => onChange(e.target.value)}
    placeholder={placeholder}
    aria-label={placeholder}
    className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm focus:border-accent focus:outline-none sm:w-64"
  />
);
