import { useState, useRef, useEffect } from "react";
import { FiSend } from "react-icons/fi";

export default function ChatInput({ onSend, disabled }) {
  const [message, setMessage] = useState("");
  const textareaRef = useRef(null);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = Math.min(textarea.scrollHeight, 150) + "px";
    }
  }, [message]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setMessage("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-dark-700 bg-dark-900 p-4"
    >
      <div className="max-w-4xl mx-auto flex items-end gap-3">
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question about the book..."
            disabled={disabled}
            rows={1}
            className="input-field resize-none pr-4 min-h-[48px] max-h-[150px]"
          />
        </div>
        <button
          type="submit"
          disabled={!message.trim() || disabled}
          className="btn-primary p-3 rounded-lg flex items-center justify-center shrink-0"
        >
          <FiSend className="w-5 h-5" />
        </button>
      </div>
      <p className="text-center text-xs text-dark-500 mt-2">
        Answers are generated strictly from the uploaded book content
      </p>
    </form>
  );
}