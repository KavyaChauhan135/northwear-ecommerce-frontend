import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  linkTo?: string;
  linkLabel?: string;
}

const SectionHeader = ({ title, subtitle, linkTo, linkLabel = 'View all' }: SectionHeaderProps) => (
  <div className="mb-8 flex items-end justify-between gap-4">
    <div>
      <h2 className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
    </div>
    {linkTo && (
      <Link to={linkTo} className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-accent hover:underline">
        {linkLabel} <FiArrowRight size={14} />
      </Link>
    )}
  </div>
);

export default SectionHeader;
