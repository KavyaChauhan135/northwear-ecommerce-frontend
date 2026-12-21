import { initial } from '@/utils/format';

interface AvatarProps {
  name?: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE = { sm: 'h-8 w-8 text-sm', md: 'h-10 w-10 text-base', lg: 'h-16 w-16 text-2xl' };

/** Circle showing the first initial of the user's first name. */
const Avatar = ({ name, size = 'sm' }: AvatarProps) => (
  <span
    className={`inline-flex shrink-0 select-none items-center justify-center rounded-full bg-accent font-semibold text-white ${SIZE[size]}`}
    aria-hidden="true"
  >
    {initial(name)}
  </span>
);

export default Avatar;
