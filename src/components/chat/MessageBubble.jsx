import ReactMarkdown from "react-markdown";
import ConfidenceBadge from "../common/ConfidenceBadge";
import CitationBlock from "./CitationBlock";
import { FiUser, FiCpu } from "react-icons/fi";

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 px-2 py-1">
      <div className="typing-dot w-2 h-2 bg-dark-400 rounded-full" />
      <div className="typing-dot w-2 h-2 bg-dark-400 rounded-full" />
      <div className="typing-dot w-2 h-2 bg-dark-400 rounded-full" />
    </div>
  );
}

/**
 * Strip internal disclaimers/warnings that shouldn't be shown to students.
 */
function cleanAnswerForDisplay(text) {
  if (!text) return text;

  // Remove the internal disclaimer
  const patterns = [
    /\n*⚠️\s*Note:.*?(?:original textbook|verify this)\.?\s*/gi,
    /\n*⚠️\s*I was unable to pinpoint.*?\.?\s*/gi,
    /\n*Note:\s*I was unable to pinpoint.*?\.?\s*/gi,
    /\n*\*\*Note:\*\*\s*I was unable.*?\.?\s*/gi,
  ];

  let cleaned = text;
  for (const pattern of patterns) {
    cleaned = cleaned.replace(pattern, "");
  }

  return cleaned.trim();
}

/**
 * Clean citations to hide internal placeholders from students.
 */
function cleanCitationsForDisplay(citations) {
  if (!citations || citations.length === 0) return [];

  return citations.map((cite) => {
    const cleaned = { ...cite };

    // Hide "TBD" or placeholder chapter names
    if (
      cleaned.chapter_name &&
      ["TBD", "tbd", "Unknown Chapter", "N/A", ""].includes(
        cleaned.chapter_name.trim()
      )
    ) {
      cleaned.chapter_name = null;
    }

    // Hide empty/placeholder topic tags
    if (cleaned.topic_tags) {
      cleaned.topic_tags = cleaned.topic_tags.filter(
        (tag) => tag && !["TBD", "N/A", ""].includes(tag.trim())
      );
    }

    return cleaned;
  });
}

export default function MessageBubble({ message }) {
  const isUser = message.role === "user";
  const isLoading = message.isLoading;

  // Clean the answer and citations before display
  const displayContent = isUser
    ? message.content
    : cleanAnswerForDisplay(message.content);

  const displayCitations = isUser
    ? []
    : cleanCitationsForDisplay(message.citations);

  return (
    <div className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
      {/* AI Avatar */}
      {!isUser && (
        <div className="w-8 h-8 rounded-lg bg-accent-600/20 flex items-center justify-center shrink-0 mt-1">
          <FiCpu className="w-4 h-4 text-accent-400" />
        </div>
      )}

      {/* Message Content */}
      <div
        className={`max-w-[75%] rounded-2xl px-4 py-3 ${
          isUser
            ? "bg-accent-600 text-white rounded-br-md"
            : "bg-dark-800 border border-dark-700 text-dark-100 rounded-bl-md"
        }`}
      >
        {isLoading ? (
          <TypingIndicator />
        ) : (
          <>
            <div className="prose prose-invert prose-sm max-w-none">
              <ReactMarkdown
                components={{
                  p: ({ children }) => (
                    <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>
                  ),
                  strong: ({ children }) => (
                    <strong className="font-semibold text-dark-50">
                      {children}
                    </strong>
                  ),
                  ul: ({ children }) => (
                    <ul className="list-disc list-inside mb-2 space-y-1">
                      {children}
                    </ul>
                  ),
                  ol: ({ children }) => (
                    <ol className="list-decimal list-inside mb-2 space-y-1">
                      {children}
                    </ol>
                  ),
                  code: ({ children }) => (
                    <code className="bg-dark-700 px-1.5 py-0.5 rounded text-accent-400 text-xs">
                      {children}
                    </code>
                  ),
                }}
              >
                {displayContent}
              </ReactMarkdown>
            </div>

            {/* Confidence (AI messages only) — DO NOT show reasoning */}
            {!isUser && message.confidence !== undefined && (
              <div className="mt-2 pt-2 border-t border-dark-700">
                <ConfidenceBadge score={message.confidence} />
              </div>
            )}

            {/* Citations (AI messages only) — cleaned */}
            {!isUser && displayCitations && displayCitations.length > 0 && (
              <CitationBlock citations={displayCitations} />
            )}
          </>
        )}
      </div>

      {/* User Avatar */}
      {isUser && (
        <div className="w-8 h-8 rounded-lg bg-dark-700 flex items-center justify-center shrink-0 mt-1">
          <FiUser className="w-4 h-4 text-dark-300" />
        </div>
      )}
    </div>
  );
}