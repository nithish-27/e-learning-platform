// 16:9 image; a missing or broken file falls back to a placeholder.
import { IconPhoto } from '@tabler/icons-react';
import { useState } from 'react';

export function CourseThumbnail({ src, title, className = 'w-full rounded-box' }) {
  const [failed, setFailed] = useState(null);
  const box = `aspect-video shrink-0 overflow-hidden ${className}`;
  return src && failed !== src ? (
    <img src={src} alt={title} className={`${box} object-cover`} onError={() => setFailed(src)} />
  ) : (
    <div
      role="img"
      aria-label={title}
      className={`${box} bg-base-200 text-muted grid place-items-center`}
    >
      <IconPhoto aria-hidden />
    </div>
  );
}
