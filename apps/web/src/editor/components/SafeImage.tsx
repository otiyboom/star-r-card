import React from 'react';
import { toast } from 'sonner';

export const SafeImage: React.FC<React.ImgHTMLAttributes<HTMLImageElement>> = ({ onError, alt, ...props }) => (
  <img
    {...props}
    alt={alt}
    onError={(event) => {
      toast.error(`图片加载失败${alt ? `：${alt}` : ''}`);
      onError?.(event);
    }}
  />
);
