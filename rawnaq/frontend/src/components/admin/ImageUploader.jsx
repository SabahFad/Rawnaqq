import { useRef } from 'react';
import { getImageUrl } from '../../utils/imageUrl';

const MAX_IMAGES = 5;

/**
 * existingImages: روابط صور موجودة مسبقاً (وضع التعديل) — قابلة للحذف الفردي
 * newFiles: ملفات جديدة مختارة من الجهاز — array of File — قابلة للحذف الفردي
 * onExistingChange(nextArray): تُستدعى بعد حذف صورة قديمة
 * onNewFilesChange(nextArray): تُستدعى بعد إضافة/حذف ملف جديد
 */
const ImageUploader = ({
  existingImages = [],
  newFiles = [],
  onExistingChange,
  onNewFilesChange,
}) => {
  const inputRef = useRef(null);
  const totalCount = existingImages.length + newFiles.length;

  const handleSelect = (e) => {
    const selected = Array.from(e.target.files || []);
    const remaining = MAX_IMAGES - totalCount;
    if (remaining <= 0) return;
    onNewFilesChange([...newFiles, ...selected.slice(0, remaining)]);
    e.target.value = '';
  };

  const removeExisting = (idx) => {
    onExistingChange(existingImages.filter((_, i) => i !== idx));
  };

  const removeNewFile = (idx) => {
    onNewFilesChange(newFiles.filter((_, i) => i !== idx));
  };

  return (
    <div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))',
          gap: '10px',
          marginBottom: '12px',
        }}
      >
        {existingImages.map((img, idx) => (
          <div key={`existing-${idx}`} style={{ position: 'relative' }}>
            <img
              src={getImageUrl(img)}
              alt={`صورة ${idx + 1}`}
              style={{
                width: '100%',
                height: '90px',
                objectFit: 'cover',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-light)',
              }}
            />
            <button type="button" onClick={() => removeExisting(idx)} style={removeBtnStyle} aria-label="حذف الصورة">
              ✕
            </button>
          </div>
        ))}

        {newFiles.map((file, idx) => (
          <div key={`new-${idx}`} style={{ position: 'relative' }}>
            <img
              src={URL.createObjectURL(file)}
              alt={`صورة جديدة ${idx + 1}`}
              style={{
                width: '100%',
                height: '90px',
                objectFit: 'cover',
                borderRadius: 'var(--radius-sm)',
                border: '2px solid var(--primary-light)',
              }}
            />
            <button type="button" onClick={() => removeNewFile(idx)} style={removeBtnStyle} aria-label="حذف الصورة">
              ✕
            </button>
          </div>
        ))}

        {totalCount < MAX_IMAGES && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            style={{
              height: '90px',
              borderRadius: 'var(--radius-sm)',
              border: '2px dashed var(--border)',
              background: 'var(--bg-light)',
              color: 'var(--primary)',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            + إضافة صورة
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
        multiple
        hidden
        onChange={handleSelect}
      />

      <p style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
        {totalCount}/{MAX_IMAGES} صور — JPG, PNG, GIF, WEBP فقط (5MB كحد أقصى لكل صورة)
      </p>
    </div>
  );
};

const removeBtnStyle = {
  position: 'absolute',
  top: '-6px',
  left: '-6px',
  width: '22px',
  height: '22px',
  borderRadius: '50%',
  border: 'none',
  background: 'var(--error)',
  color: '#fff',
  fontSize: '11px',
  lineHeight: 1,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

export default ImageUploader;