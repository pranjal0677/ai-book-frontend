import { useOutletContext, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import BookUpload from "../components/book/BookUpload";
import BookStatus from "../components/book/BookStatus";
import { FiShield } from "react-icons/fi";

export default function UploadPage() {
  const { refreshBookInfo, showToast } = useOutletContext();
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleUploadSuccess = (data) => {
    showToast("Book uploaded and indexed successfully!", "success");
    refreshBookInfo();

    setTimeout(() => {
      navigate("/");
    }, 2000);
  };

  const handleReset = () => {
    showToast(
      "Vector store reset successfully. Upload a new book to continue.",
      "info"
    );
    refreshBookInfo();
    navigate("/upload", { replace: true });
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  // This shouldn't happen (route is protected), but just in case
  if (!isAdmin) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <FiShield className="w-12 h-12 text-dark-500 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-dark-200">Admin Access Required</h2>
          <p className="text-dark-400 mt-1">
            Only administrators can upload books.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold text-dark-50">Upload Book</h1>
            <p className="text-dark-400 mt-1">
              Upload a PDF textbook for students to ask questions about
            </p>
          </div>
          <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <FiShield className="w-3 h-3" />
            Admin Only
          </span>
        </div>

        {/* Upload Component */}
        <BookUpload onUploadSuccess={handleUploadSuccess} />

        {/* Current Status */}
        <BookStatus onReset={handleReset} />
      </div>
    </div>
  );
}