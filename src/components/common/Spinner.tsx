interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE = { sm: 'h-4 w-4 border-2', md: 'h-6 w-6 border-2', lg: 'h-10 w-10 border-[3px]' };

const Spinner = ({ size = 'md', className = '' }: SpinnerProps) => (
  <span
    role="status"
    aria-label="Loading"
    className={`inline-block animate-spin rounded-full border-current border-r-transparent ${SIZE[size]} ${className}`}
  />
);

export const PageLoader = () => (
  <div className="flex min-h-[50vh] items-center justify-center text-gray-400">
    <Spinner size="lg" />
  </div>
);

export default Spinner;
