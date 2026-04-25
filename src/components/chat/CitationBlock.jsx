import { useState } from "react";
import { FiChevronDown, FiChevronUp, FiBookOpen } from "react-icons/fi";

export default function CitationBlock({ citations }) {
  const [expanded, setExpanded] = useState(false);

  if (!citations || citations.length === 0) return null;

  return (
    <div className="mt-3">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 text-xs font-medium text-dark-400 hover:text-dark-200 transition-colors"
      >
        <FiBookOpen className="w-3.5 h-3.5" />
        <span>
          {citations.length} Source{citations.length > 1 ? "s" : ""} Referenced
        </span>
        {expanded ? (
          <FiChevronUp className="w-3.5 h-3.5" />
        ) : (
          <FiChevronDown className="w-3.5 h-3.5" />
        )}
      </button>

      {expanded && (
        <div className="mt-2 space-y-2">
          {citations.map((cite, idx) => {
            const sourceId = cite.source_id || idx + 1;
            const page = cite.page_reference || cite.page || null;
            const quote = cite.quote || cite.text || cite.content || "";

            // Clean chapter name — hide placeholders
            let chapter = cite.chapter_name || cite.chapter || null;
            if (
              chapter &&
              ["TBD", "tbd", "Unknown Chapter", "N/A", "unknown"].includes(
                chapter.trim()
              )
            ) {
              chapter = null;
            }

            // Clean topic tags
            const tags = (cite.topic_tags || []).filter(
              (tag) =>
                tag && !["TBD", "tbd", "N/A", ""].includes(tag.trim())
            );

            return (
              <div
                key={idx}
                className="bg-dark-850 border border-dark-700 rounded-lg p-3 text-xs"
              >
                {/* Header */}
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className="bg-accent-600/20 text-accent-400 px-1.5 py-0.5 rounded font-mono font-bold">
                    [{sourceId}]
                  </span>
                  {page && (
                    <span className="text-dark-300 font-medium">
                      Page {page}
                    </span>
                  )}
                  {chapter && (
                    <span className="text-dark-500">• {chapter}</span>
                  )}
                </div>

                {/* Tags */}
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-2">
                    {tags.map((tag, tagIdx) => (
                      <span
                        key={tagIdx}
                        className="bg-dark-700 text-dark-300 px-2 py-0.5 rounded-full text-[10px]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Quote */}
                {quote && (
                  <p className="text-dark-300 leading-relaxed italic border-l-2 border-accent-600/30 pl-3">
                    &ldquo;{quote}&rdquo;
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}