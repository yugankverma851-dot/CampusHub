import { useState, useRef, useEffect } from "react";
import { ImagePlus, X, UploadCloud, Link as LinkIcon, AlertCircle } from "lucide-react";
import { validateImageFile } from "../services/storage";

export default function ImageUploadField({
  label = "Upload Image",
  file = null,
  onFileChange,
  url = "",
  onUrlChange,
  disabled = false,
  required = false,
  helperText = "PNG, JPG, WebP, or GIF up to 5MB.",
}) {
  const [dragActive, setDragActive] = useState(false);
  const [localError, setLocalError] = useState("");
  const [mode, setMode] = useState("file"); // "file" | "url"
  const [fileUrl, setFileUrl] = useState("");
  const inputRef = useRef(null);

  // Synchronize state when parent resets or clears file prop
  if (!file && fileUrl) {
    URL.revokeObjectURL(fileUrl);
    setFileUrl("");
  }

  // Cleanup object URL on unmount
  useEffect(() => {
    return () => {
      if (fileUrl) {
        URL.revokeObjectURL(fileUrl);
      }
    };
  }, [fileUrl]);

  const previewUrl = mode === "file" ? fileUrl : (url || "");

  function handleFile(selectedFile) {
    if (!selectedFile) return;
    const validation = validateImageFile(selectedFile);
    if (!validation.valid) {
      setLocalError(validation.error);
      return;
    }
    setLocalError("");
    if (fileUrl) {
      URL.revokeObjectURL(fileUrl);
    }
    const nextUrl = URL.createObjectURL(selectedFile);
    setFileUrl(nextUrl);
    onFileChange?.(selectedFile);
    // Clear URL when a direct file is chosen
    onUrlChange?.("");
  }

  function handleDrag(e) {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }

  function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (disabled) return;
    const droppedFile = e.dataTransfer?.files?.[0];
    if (droppedFile) {
      handleFile(droppedFile);
    }
  }

  function handleRemove() {
    if (fileUrl) {
      URL.revokeObjectURL(fileUrl);
      setFileUrl("");
    }
    onFileChange?.(null);
    onUrlChange?.("");
    setLocalError("");
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
  };

  return (
    <div className="image-upload-field">
      <div className="image-upload-header">
        <label className="image-upload-label">
          {label} {required && <span className="req">*</span>}
        </label>
        <div className="image-upload-mode-toggle">
          <button
            type="button"
            className={`mode-btn ${mode === "file" ? "active" : ""}`}
            onClick={() => {
              setMode("file");
              setLocalError("");
            }}
            disabled={disabled}
          >
            <UploadCloud size={13} /> Upload
          </button>
          <button
            type="button"
            className={`mode-btn ${mode === "url" ? "active" : ""}`}
            onClick={() => {
              setMode("url");
              setLocalError("");
            }}
            disabled={disabled}
          >
            <LinkIcon size={13} /> Web Link
          </button>
        </div>
      </div>

      {localError && (
        <div className="upload-error-banner" role="alert">
          <AlertCircle size={15} />
          <span>{localError}</span>
        </div>
      )}

      {mode === "file" ? (
        previewUrl ? (
          <div className="image-preview-card">
            <div className="preview-media">
              <img src={previewUrl} alt="Upload preview" className="preview-img" />
            </div>
            <div className="preview-info">
              <span className="preview-name">{file?.name || "Uploaded Image"}</span>
              {file?.size && <small className="preview-size">{formatFileSize(file.size)}</small>}
              <div className="preview-actions">
                <button
                  type="button"
                  className="preview-change-btn"
                  onClick={() => inputRef.current?.click()}
                  disabled={disabled}
                >
                  Change
                </button>
                <button
                  type="button"
                  className="preview-remove-btn"
                  onClick={handleRemove}
                  disabled={disabled}
                  aria-label="Remove image"
                >
                  <X size={14} /> Remove
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div
            className={`upload-dropzone ${dragActive ? "drag-active" : ""} ${disabled ? "disabled" : ""}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => !disabled && inputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                inputRef.current?.click();
              }
            }}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              style={{ display: "none" }}
              disabled={disabled}
              onChange={(e) => {
                const picked = e.target.files?.[0];
                if (picked) handleFile(picked);
              }}
            />
            <div className="dropzone-content">
              <div className="dropzone-icon">
                <ImagePlus size={24} />
              </div>
              <p className="dropzone-main-text">
                <strong>Click to choose image</strong> or drag and drop
              </p>
              <small className="dropzone-sub-text">{helperText}</small>
            </div>
          </div>
        )
      ) : (
        <div className="url-input-container">
          <input
            type="url"
            placeholder="https://example.com/photo.jpg"
            value={url}
            onChange={(e) => {
              onUrlChange?.(e.target.value);
              onFileChange?.(null);
            }}
            disabled={disabled}
          />
          {url && (
            <div className="url-preview-thumb">
              <img
                src={url}
                alt="URL preview"
                onError={() => setLocalError("Could not load image preview from this URL.")}
                onLoad={() => setLocalError("")}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
