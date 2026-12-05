// Checks type and size before upload and shows a preview (IX-18).
import { FileInput } from '../../../components/ui/fields.jsx';
import { LIMITS } from '@elearn/shared';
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
    <div className="flex flex-col gap-2">
      <FileInput
        label="Thumbnail"
        description="JPEG, PNG or WebP, up to 2 MB. Cropped to 16:9."
        accept={TYPES.join(',')}
        file={file}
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
          className="rounded-field w-60"
        />
      )}
    </div>
  );
}
