import { useState, useEffect } from "react";
import { getVectorInfo, resetVectors } from "../../api/axios";
import { FiDatabase, FiTrash2, FiRefreshCw, FiAlertTriangle } from "react-icons/fi";
import LoadingSpinner from "../common/LoadingSpinner";

export default function BookStatus({ onReset }) {
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState("");

  const fetchInfo = async () => {
    setLoading(true);
    try {
      const res = await getVectorInfo();
      setInfo(res.data);
      setError("");
    } catch (err) {
      setInfo(null);
      setError("Could not fetch vector info");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInfo();
  }, []);

  const handleReset = async () => {
    if (
      !window.confirm(
        "⚠️ This will delete ALL indexed book data from the vector store.\n\n" +
          "You will need to re-upload the book.\n\n" +
          "Are you sure?"
      )
    )
      return;

    setResetting(true);
    setError("");

    try {
      const res = await resetVectors();
      console.log("Reset response:", res.data);

      // Clear local state
      setInfo(null);

      // Notify parent
      if (onReset) onReset();
    } catch (err) {
      console.error("Reset failed:", err);
      const detail =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        "Reset failed. Please try again.";
      setError(detail);
    } finally {
      setResetting(false);
    }
  };

  if (loading) {
    return (
      <div className="card">
        <div className="flex items-center justify-center py-4">
          <LoadingSpinner size="sm" text="Loading vector info..." />
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-dark-100 flex items-center gap-2">
          <FiDatabase className="w-4 h-4 text-accent-400" />
          Vector Store Status
        </h3>
        <div className="flex gap-2">
          <button
            onClick={fetchInfo}
            className="p-1.5 text-dark-400 hover:text-dark-200 hover:bg-dark-700 rounded-lg transition-colors"
            title="Refresh"
          >
            <FiRefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg p-3 mb-3 text-xs">
          <FiAlertTriangle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {/* No Data */}
      {(!info || !info.vectors_count || info.vectors_count === 0) && !error ? (
        <div className="text-center text-dark-400 text-sm py-4">
          <FiDatabase className="w-6 h-6 mx-auto mb-2 opacity-50" />
          <p>No book indexed yet</p>
          <p className="text-xs text-dark-500 mt-1">
            Upload a PDF above to get started
          </p>
        </div>
      ) : (
        info &&
        info.vectors_count > 0 && (
          <>
            {/* Stats */}
            <div className="space-y-2 text-xs mb-4">
              <div className="flex justify-between">
                <span className="text-dark-400">Status</span>
                <span className="text-green-400 font-medium flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                  Active
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-400">Vectors Stored</span>
                <span className="text-dark-200 font-medium">
                  {info.vectors_count?.toLocaleString()}
                </span>
              </div>
              {info.name && (
                <div className="flex justify-between">
                  <span className="text-dark-400">Collection</span>
                  <span className="text-dark-200 font-medium">{info.name}</span>
                </div>
              )}
              {info.vector_size && (
                <div className="flex justify-between">
                  <span className="text-dark-400">Dimensions</span>
                  <span className="text-dark-200 font-medium">
                    {info.vector_size}
                  </span>
                </div>
              )}
            </div>

            {/* Reset Button */}
            <button
              onClick={handleReset}
              disabled={resetting}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-medium border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-50"
            >
              {resetting ? (
                <>
                  <div className="w-3.5 h-3.5 border border-red-400 border-t-transparent rounded-full animate-spin" />
                  Resetting...
                </>
              ) : (
                <>
                  <FiTrash2 className="w-3.5 h-3.5" />
                  Reset Vector Store
                </>
              )}
            </button>
          </>
        )
      )}
    </div>
  );
}