import { useState, useEffect, useCallback } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Toast from "../common/Toast";
import { getVectorInfo } from "../../api/axios";

export default function Layout() {
  const [bookInfo, setBookInfo] = useState(null);
  const [toast, setToast] = useState(null);

  const fetchBookInfo = useCallback(async () => {
    try {
      const vectorRes = await getVectorInfo();
      if (vectorRes.data && vectorRes.data.vectors_count > 0) {
        setBookInfo({
          title: vectorRes.data.name || "Uploaded Book",
          total_chunks: vectorRes.data.vectors_count,
        });
      } else {
        setBookInfo(null);
      }
    } catch {
      setBookInfo(null);
    }
  }, []);

  useEffect(() => {
    fetchBookInfo();
  }, [fetchBookInfo]);

  const showToast = (message, type = "info") => {
    setToast({ message, type });
  };

  return (
    <div className="flex min-h-screen bg-dark-950">
      <Sidebar bookInfo={bookInfo} />

      <main className="flex-1 flex flex-col">
        <Outlet context={{ bookInfo, refreshBookInfo: fetchBookInfo, showToast }} />
      </main>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}