import React, { useRef } from 'react';

/**
 * UploadField - reusable file-upload input.
 * Props: value {File[]}, onChange, multiple, maxFiles, accept
 */
const UploadField = ({ value = [], onChange, multiple = false, maxFiles = 5, accept = 'image/*' }) => {
  const inputRef = useRef(null);

  const handleChange = (e) => {
    const selected = Array.from(e.target.files || []);
    const merged = multiple
      ? [...value, ...selected].slice(0, maxFiles)
      : selected.slice(0, 1);
    onChange(merged);
    if (inputRef.current) inputRef.current.value = '';
  };

  const removeFile = (idx) => {
    onChange(value.filter((_, i) => i !== idx));
  };

  return (
    <div>
      <div
        className="border rounded p-3 bg-light d-flex flex-wrap align-items-center upload-field-dropzone"
        onClick={() => inputRef.current && inputRef.current.click()}
      >
        {value.length === 0 && (
          <span className="text-muted small">
            <i className="material-icons align-middle mr-1 upload-field-icon">upload_file</i>
            Click to upload {multiple ? 'up to ' + maxFiles + ' files' : 'a file'}
          </span>
        )}
        {value.map((file, idx) => (
          <span
            key={idx}
            className="badge badge-secondary mr-2 mb-1 d-flex align-items-center upload-field-badge"
            onClick={(e) => { e.stopPropagation(); removeFile(idx); }}
            title="Click to remove"
          >
            <i className="material-icons mr-1 upload-field-icon">image</i>
            {file.name}
            <i className="material-icons ml-1 upload-field-icon">close</i>
          </span>
        ))}
        {multiple && value.length > 0 && value.length < maxFiles && (
          <span className="text-muted small ml-2">
            <i className="material-icons align-middle upload-field-icon">add</i>
          </span>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="upload-field-input-hidden"
        onChange={handleChange}
      />
    </div>
  );
};

export default UploadField;
