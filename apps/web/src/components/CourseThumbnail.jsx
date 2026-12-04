// 16:9 image; a missing or broken file falls back to a placeholder.
import { AspectRatio, Center, Image } from '@mantine/core';
import { IconPhoto } from '@tabler/icons-react';
import { useState } from 'react';

export function CourseThumbnail({ src, title, w, radius = 'md' }) {
  const [failed, setFailed] = useState(null);
  return (
    <AspectRatio ratio={16 / 9} w={w} miw={w}>
      {src && failed !== src ? (
        <Image src={src} alt={title} radius={radius} onError={() => setFailed(src)} />
      ) : (
        <Center
          role="img"
          aria-label={title}
          bg="var(--mantine-color-default-hover)"
          c="dimmed"
          style={{ borderRadius: `var(--mantine-radius-${radius})` }}
        >
          <IconPhoto aria-hidden />
        </Center>
      )}
    </AspectRatio>
  );
}
