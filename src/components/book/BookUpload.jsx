import { useState, useRef, useEffect } from "react";
import { uploadBook } from "../../api/axios";
import api from "../../api/axios";
import { FiUploadCloud, FiFile, FiX, FiCheck, FiEdit3 } from "react-icons/fi";
import LoadingSpinner from "../common/LoadingSpinner";

export default function BookUpload({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const [maxSizeMB, setMaxSizeMB] = useState(50);

  // Fetch max upload size from backend
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const res = await api.get("/config/public");
        if (res.data?.max_upload_size_mb) {
          setMaxSizeMB(res.data.max_upload_size_mb);
        }
      } catch {
        console.warn("Could not fetch config, using default max size:", maxSizeMB, "MB");
      }
    };
    fetchConfig();
  }, []);

  const handleFileSelect = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;

    if (selected.type !== "application/pdf") {
      setError("Please upload a PDF file");
      return;
    }
    if (selected.size > maxSizeMB * 1024 * 1024) {
      setError(`File size must be under ${maxSizeMB}MB`);
      return;
    }

    setFile(selected);
    setError("");
    setStatus("idle");

    const suggestedTitle = selected.name
      .replace(/\.pdf$/i, "")
      .replace(/[_-]/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    setTitle(suggestedTitle);
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setStatus("uploading");
    setError("");

    const formData = new FormData();
    formData.append("file", file);
    if (title.trim()) {
      formData.append("title", title.trim());
    }

    try {
      setStatus("processing");
      setProgress(30);

      const response = await uploadBook(formData);

      setProgress(100);
      setStatus("done");

      if (onUploadSuccess) {
        onUploadSuccess(response.data);
      }
    } catch (err) {
      setStatus("error");
      setError(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          "Upload failed. Please try again."
      );
    } finally {
      setUploading(false);
    }
  };

  const resetUpload = () => {
    setFile(null);
    setTitle("");
    setStatus("idle");
    setProgress(0);
    setError("");
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="card max-w-xl mx-auto">
      <h2 className="text-lg font-semibold text-dark-50 mb-4">
        Upload Textbook
      </h2>

      {!file ? (
        <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-dark-600 rounded-xl cursor-pointer hover:border-accent-500 hover:bg-dark-800/50 transition-all">
          <FiUploadCloud className="w-10 h-10 text-dark-400 mb-3" />
          <p className="text-sm text-dark-300 mb-1">
            <span className="text-accent-400 font-medium">Click to upload</span>{" "}
            or drag and drop
          </p>
          <p className="text-xs text-dark-500">PDF only, up to {maxSizeMB}MB</p>
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileSelect}
            className="hidden"
          />
        </label>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-dark-850 rounded-lg p-3 border border-dark-700">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-500/10 rounded-lg flex items-center justify-center">
                <FiFile className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-dark-100 truncate max-w-[250px]">
                  {file.name}
                </p>
                <p className="text-xs text-dark-400">
                  {(file.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>
            </div>
            {status !== "processing" && status !== "uploading" && (
              <button
                onClick={resetUpload}
                className="p-1.5 text-dark-400 hover:text-dark-200 hover:bg-dark-700 rounded-lg"
              >
                <FiX className="w-4 h-4" />
              </button>
            )}
          </div>

          {(status === "idle" || status === "error") && (
            <div>
              <label className="block text-sm font-medium text-dark-200 mb-1.5">
                <FiEdit3 className="w-3.5 h-3.5 inline mr-1.5" />
                Book Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Biology, Introduction to Physics"
                className="input-field"
              />
              <p className="text-xs text-dark-500 mt-1">
                Auto-detected from filename. You can edit it.
              </p>
            </div>
          )}

          {(status === "uploading" || status === "processing") && (
            <div>
              <div className="flex justify-between text-xs text-dark-400 mb-1.5">
                <span>
                  {status === "uploading"
                    ? "Uploading..."
                    : "Processing & indexing..."}
                </span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-dark-700 rounded-full h-2">
                <div
                  className="bg-accent-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {status === "processing" && (
            <div className="flex items-center justify-center gap-3 py-2">
              <LoadingSpinner size="sm" />
              <span className="text-sm text-dark-300">
                Extracting text, chunking, and generating embeddings...
              </span>
            </div>
          )}

          {status === "done" && (
            <div className="flex items-center gap-2 text-green-400 bg-green-500/10 border border-green-500/20 rounded-lg p-3">
              <FiCheck className="w-5 h-5" />
              <span className="text-sm font-medium">
                Book uploaded and indexed successfully!
              </span>
            </div>
          )}

          {status === "idle" && (
            <button onClick={handleUpload} className="btn-primary w-full">
              Upload & Process
            </button>
          )}

          {status === "done" && (
            <button
              onClick={resetUpload}
              className="btn-secondary w-full text-center"
            >
              Upload Another Book
            </button>
          )}
        </div>
      )}

      {error && (
        <div className="mt-4 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg p-3">
          {error}
        </div>
      )}
    </div>
  );
}