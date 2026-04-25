import { useState, useRef, useEffect } from "react";
import MessageBubble from "./MessageBubble";
import ChatInput from "./ChatInput";
import { askQuestion, getVectorInfo, getReadyBooks } from "../../api/axios";
import {
  FiBookOpen,
  FiAlertTriangle,
  FiUploadCloud,
  FiChevronDown,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import LoadingSpinner from "../common/LoadingSpinner";

export default function ChatWindow() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [pipelineStatus, setPipelineStatus] = useState("checking");

  const [books, setBooks] = useState([]);
  const [selectedBookId, setSelectedBookId] = useState(null);
  const [showBookDropdown, setShowBookDropdown] = useState(false);

  const messagesEndRef = useRef(null);
  const dropdownRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // ── Check pipeline + fetch books on mount ─────────────────────────
  useEffect(() => {
    checkPipeline();
    fetchBooks();
  }, []);

  // ── FIXED: Only poll when NOT ready, with longer interval ─────────
  useEffect(() => {
    if (pipelineStatus === "ready") return; // ← Stop polling when ready

    const interval = setInterval(() => {
      checkPipeline();
      fetchBooks();
    }, 30000); // ← 30 seconds instead of 10

    return () => clearInterval(interval);
  }, [pipelineStatus]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowBookDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const checkPipeline = async () => {
    try {
      const res = await getVectorInfo();
      const data = res.data;
      if (data && data.vectors_count && data.vectors_count > 0) {
        setPipelineStatus("ready");
      } else {
        setPipelineStatus("no-book");
      }
    } catch {
      setPipelineStatus("error");
    }
  };

  const fetchBooks = async () => {
    try {
      const res = await getReadyBooks();
      setBooks(res.data || []);
    } catch {
      // silent fail
    }
  };

  const selectedBook = books.find((b) => b.id === selectedBookId);
  const selectorLabel = selectedBook ? selectedBook.title : "All Books";

  const handleSend = async (question) => {
    const userMessage = {
      id: Date.now(),
      role: "user",
      content: question,
      bookTitle: selectorLabel,
    };
    setMessages((prev) => [...prev, userMessage]);

    const loadingId = Date.now() + 1;
    setMessages((prev) => [
      ...prev,
      { id: loadingId, role: "assistant", isLoading: true },
    ]);
    setIsLoading(true);

    try {
      const response = await askQuestion(question, selectedBookId);
      const data = response.data;

      const aiMessage = {
        id: loadingId,
        role: "assistant",
        content: data.answer || data.response || "No answer received.",
        confidence: data.confidence_score ?? data.confidence ?? null,
        citations: data.citations || data.sources || [],
        bookId: data.book_id || null,
      };

      setMessages((prev) =>
        prev.map((msg) => (msg.id === loadingId ? aiMessage : msg))
      );
    } catch (error) {
      let errorMsg =
        error.response?.data?.detail ||
        error.response?.data?.message ||
        "Something went wrong. Please try again.";

      // ── NEW: Handle rate limit (429) specifically ─────────────────
      if (error.response?.status === 429) {
        errorMsg =
          "⏳ Rate limit reached. The AI model needs a short break. Please wait 1-2 minutes and try again.";
      } else if (error.response?.status === 503) {
        errorMsg =
          "📚 The book is still being processed. Please wait a moment and try again.";
        setTimeout(checkPipeline, 3000);
      }

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === loadingId
            ? {
                id: loadingId,
                role: "assistant",
                content: `⚠️ ${errorMsg}`,
                isError: true,
              }
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  // ── Render: Checking status ───────────────────────────────────────
  if (pipelineStatus === "checking") {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <LoadingSpinner size="lg" text="Checking book status..." />
      </div>
    );
  }

  if (pipelineStatus === "no-book") {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-center px-4">
        <div className="w-16 h-16 bg-yellow-500/10 rounded-2xl flex items-center justify-center mb-6">
          <FiUploadCloud className="w-8 h-8 text-yellow-400" />
        </div>
        <h2 className="text-xl font-semibold text-dark-100 mb-2">
          No Book Uploaded Yet
        </h2>
        <p className="text-dark-400 max-w-md mb-6">
          You need to upload a textbook PDF before you can start asking
          questions. The AI will answer strictly from the book content.
        </p>
        <Link
          to="/upload"
          className="btn-primary inline-flex items-center gap-2"
        >
          <FiUploadCloud className="w-4 h-4" />
          Upload a Book
        </Link>
        <button
          onClick={() => {
            checkPipeline();
            fetchBooks();
          }}
          className="mt-3 text-sm text-dark-400 hover:text-dark-200 underline"
        >
          I already uploaded — refresh status
        </button>
      </div>
    );
  }

  if (pipelineStatus === "error") {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-center px-4">
        <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center mb-6">
          <FiAlertTriangle className="w-8 h-8 text-red-400" />
        </div>
        <h2 className="text-xl font-semibold text-dark-100 mb-2">
          Connection Error
        </h2>
        <p className="text-dark-400 max-w-md mb-6">
          Unable to connect to the backend. Make sure the server is running.
        </p>
        <button onClick={checkPipeline} className="btn-primary">
          Retry
        </button>
      </div>
    );
  }

  // ── Render: Normal chat (pipeline ready) ──────────────────────────
  return (
    <div className="flex flex-col h-screen">
      {/* ── Top bar: Book selector ───────────────────────────────── */}
      {books.length > 0 && (
        <div className="border-b border-dark-700 px-6 py-3 flex items-center gap-3 bg-dark-900/50 backdrop-blur-sm">
          <FiBookOpen className="w-4 h-4 text-dark-400" />
          <span className="text-sm text-dark-400">Searching in:</span>

          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowBookDropdown(!showBookDropdown)}
              className="flex items-center gap-2 px-3 py-1.5 bg-dark-800 border border-dark-600 rounded-lg text-sm text-dark-100 hover:bg-dark-700 transition-colors"
            >
              <span className="max-w-[200px] truncate">{selectorLabel}</span>
              <FiChevronDown
                className={`w-3.5 h-3.5 text-dark-400 transition-transform ${
                  showBookDropdown ? "rotate-180" : ""
                }`}
              />
            </button>

            {showBookDropdown && (
              <div className="absolute top-full left-0 mt-1 w-72 bg-dark-800 border border-dark-600 rounded-lg shadow-xl z-50 overflow-hidden">
                <button
                  onClick={() => {
                    setSelectedBookId(null);
                    setShowBookDropdown(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                    selectedBookId === null
                      ? "bg-accent-600/20 text-accent-400"
                      : "text-dark-200 hover:bg-dark-700"
                  }`}
                >
                  <div className="font-medium">📚 All Books</div>
                  <div className="text-xs text-dark-400 mt-0.5">
                    Search across all uploaded books
                  </div>
                </button>

                <div className="border-t border-dark-700" />

                {books.map((book) => (
                  <button
                    key={book.id}
                    onClick={() => {
                      setSelectedBookId(book.id);
                      setShowBookDropdown(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                      selectedBookId === book.id
                        ? "bg-accent-600/20 text-accent-400"
                        : "text-dark-200 hover:bg-dark-700"
                    }`}
                  >
                    <div className="font-medium truncate">{book.title}</div>
                    <div className="text-xs text-dark-400 mt-0.5">
                      {book.total_chunks} chunks indexed
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.length === 0 ? (
            <EmptyState
              onSuggestionClick={handleSend}
              bookCount={books.length}
            />
          ) : (
            messages.map((msg) => <MessageBubble key={msg.id} message={msg} />)
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input area */}
      <ChatInput onSend={handleSend} disabled={isLoading} />
    </div>
  );
}

function EmptyState({ onSuggestionClick, bookCount }) {
  const suggestions = [
    "What are the main topics covered?",
    "Summarize chapter 1",
    "Explain the key concepts",
    "What are the important definitions?",
  ];

  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[60vh] text-center">
      <div className="w-16 h-16 bg-accent-600/10 rounded-2xl flex items-center justify-center mb-6">
        <FiBookOpen className="w-8 h-8 text-accent-400" />
      </div>
      <h2 className="text-xl font-semibold text-dark-100 mb-2">
        Ask anything about your {bookCount > 1 ? "books" : "book"}
      </h2>
      <p className="text-dark-400 max-w-md mb-2">
        Your questions will be answered strictly from the uploaded book content,
        with citations and confidence scores.
      </p>
      {bookCount > 1 && (
        <p className="text-dark-500 text-sm max-w-md mb-6">
          💡 Use the book selector above to search a specific book, or search
          across all {bookCount} books at once.
        </p>
      )}
      {bookCount <= 1 && <div className="mb-6" />}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg w-full">
        {suggestions.map((q) => (
          <button
            key={q}
            className="text-left text-sm text-dark-300 bg-dark-800 border border-dark-700 rounded-lg px-4 py-3 hover:bg-dark-700 hover:text-dark-100 transition-all"
            onClick={() => onSuggestionClick(q)}
          >
            "{q}"
          </button>
        ))}
      </div>
    </div>
  );
}