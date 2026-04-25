import { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getReadyBooks } from "../../api/axios";
import {
  FiMessageSquare,
  FiUpload,
  FiLogOut,
  FiBook,
  FiUser,
  FiShield,
  FiRefreshCw,
} from "react-icons/fi";

export default function Sidebar({ bookInfo }) {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  // ── NEW: Track multiple books ─────────────────────────────────────
  const [books, setBooks] = useState([]);
  const [loadingBooks, setLoadingBooks] = useState(false);

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    setLoadingBooks(true);
    try {
      const res = await getReadyBooks();
      setBooks(res.data || []);
    } catch {
      // silent fail
    } finally {
      setLoadingBooks(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    {
      to: "/",
      icon: FiMessageSquare,
      label: "Chat",
      roles: ["admin", "student"],
    },
    { to: "/upload", icon: FiUpload, label: "Upload Book", roles: ["admin"] },
  ];

  const visibleNavItems = navItems.filter((item) =>
    item.roles.includes(user?.role)
  );

  const totalChunks = books.reduce((sum, b) => sum + (b.total_chunks || 0), 0);

  return (
    <aside className="w-64 bg-dark-900 border-r border-dark-700 flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="p-5 border-b border-dark-700">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-accent-600 rounded-lg flex items-center justify-center">
            <FiBook className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold text-dark-50">AI Book</h1>
            <p className="text-xs text-dark-400">Interactive Learning</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        {visibleNavItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                isActive
                  ? "bg-accent-600/20 text-accent-400"
                  : "text-dark-300 hover:bg-dark-800 hover:text-dark-100"
              }`
            }
          >
            <Icon className="w-4.5 h-4.5" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* ── Book List (replaces single book status) ────────────────── */}
      <div className="mx-3 mb-3">
        <div className="flex items-center justify-between mb-2 px-1">
          <span className="text-xs font-medium text-dark-400 uppercase tracking-wider">
            Books ({books.length})
          </span>
          <button
            onClick={fetchBooks}
            className="p-1 text-dark-500 hover:text-dark-300 transition-colors"
            title="Refresh book list"
          >
            <FiRefreshCw
              className={`w-3 h-3 ${loadingBooks ? "animate-spin" : ""}`}
            />
          </button>
        </div>

        {books.length === 0 ? (
          <div className="p-3 bg-dark-800 rounded-lg border border-dark-700">
            <p className="text-xs text-dark-500 text-center">
              No books uploaded yet
            </p>
          </div>
        ) : (
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
            {books.map((book) => (
              <div
                key={book.id}
                className="p-2.5 bg-dark-800 rounded-lg border border-dark-700 hover:border-dark-600 transition-colors"
              >
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-400 flex-shrink-0" />
                  <span className="text-xs font-medium text-dark-200 truncate">
                    {book.title}
                  </span>
                </div>
                <p className="text-[10px] text-dark-500 ml-3.5">
                  {book.total_chunks} chunks
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Total stats */}
        {books.length > 0 && (
          <div className="mt-2 px-1">
            <p className="text-[10px] text-dark-500">
              Total: {totalChunks} chunks across {books.length} book
              {books.length !== 1 ? "s" : ""}
            </p>
          </div>
        )}
      </div>

      {/* User Info + Logout */}
      <div className="p-3 border-t border-dark-700">
        <div className="flex items-center justify-between px-3 py-2">
          <div className="flex items-center gap-2">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center ${
                isAdmin ? "bg-amber-500/20" : "bg-dark-700"
              }`}
            >
              {isAdmin ? (
                <FiShield className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <FiUser className="w-3.5 h-3.5 text-dark-300" />
              )}
            </div>
            <div className="flex flex-col">
              <span className="text-sm text-dark-200 truncate max-w-[120px]">
                {user?.name || "User"}
              </span>
              <span
                className={`text-[10px] font-medium ${
                  isAdmin ? "text-amber-400" : "text-dark-500"
                }`}
              >
                {isAdmin ? "Admin" : "Student"}
              </span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="p-1.5 text-dark-400 hover:text-red-400 hover:bg-dark-800 rounded-lg transition-colors"
            title="Logout"
          >
            <FiLogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}