// Checks type and size before upload and shows a preview (IX-18).
import { LIMITS } from '@elearn/shared';
import { FileInput, Stack } from '@mantine/core';
import { useEffect, useMemo, useState } from 'react';
import { CourseThumbnail } from '../../../components/CourseThumbnail.jsx';

const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const imageError = (file) => {
  if (!TYPES.includes(file.type)) return 'Use a JPEG, PNG or WebP image.';
  if (file.size > LIMITS.MAX_UPLOAD_BYTES) return 'The image must be 2 MB or smaller.';
  return null;
};

export function ImageUpload({ file, onChange, currentUrl, title }) {
  const [error, setError] = useState(null);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  return (
    <Stack gap="xs">
      <FileInput
        label="Thumbnail"
        description="JPEG, PNG or WebP, up to 2 MB. Cropped to 16:9."
        placeholder={currentUrl ? 'Choose a new image' : 'Choose an image'}
        accept={TYPES.join(',')}
        clearable
        clearButtonProps={{ 'aria-label': 'Remove chosen image' }}
        value={file}
        error={error}
        onChange={(next) => {
          const problem = next ? imageError(next) : null;
          setError(problem);
          onChange(problem ? null : next);
        }}
      />
      {(preview || currentUrl) && (
        <CourseThumbnail
          src={preview ?? currentUrl}
          title={preview ? 'Preview of the chosen image' : `Current image of ${title}`}
          w={240}
        />
      )}
    </Stack>
  );
}
