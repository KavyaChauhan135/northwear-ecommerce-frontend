import { useState, type ImgHTMLAttributes } from 'react';
import { PLACEHOLDER_IMAGE } from '@/utils/image';

/** <img> that falls back to a neutral placeholder if the URL fails. */
const ProductImage = ({ src, alt = '', className = '', ...rest }: ImgHTMLAttributes<HTMLImageElement>) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showFallback = !src || failedSrc === src;
  return (
    <img
      src={showFallback ? PLACEHOLDER_IMAGE : src}
      alt={alt}
      loading="lazy"
      onError={() => setFailedSrc(typeof src === 'string' ? src : null)}
      className={`bg-gray-100 object-cover ${className}`}
      {...rest}
    />
  );
};

export default ProductImage;
