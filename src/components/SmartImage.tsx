import React, { useState } from 'react';
import { FALLBACK_FASHION_IMAGE } from '../utils/helpers';

interface SmartImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
}

export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  alt,
  className = '',
  ...rest
}) => {
  const [imgSrc, setImgSrc] = useState(src || FALLBACK_FASHION_IMAGE);

  React.useEffect(() => {
    setImgSrc(src || FALLBACK_FASHION_IMAGE);
  }, [src]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      onError={() => {
        if (imgSrc !== FALLBACK_FASHION_IMAGE) {
          setImgSrc(FALLBACK_FASHION_IMAGE);
        }
      }}
      className={className}
      {...rest}
    />
  );
};
