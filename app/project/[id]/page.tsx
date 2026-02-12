"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

type Category = "feature" | "bug" | "thought" | "default";

interface Idea {
  id: string;
  content: string;
  category: Category;
  timestamp: number;
  expanded?: boolean;
}

interface Project {
  id: string;
  name: string;
  createdAt: number;
  ideas: Idea[];
}

const CATEGORY_PREFIXES: Record<string, Category> = {
  "feat:": "feature",
  "bug:": "bug",
  "think:": "thought",
};

const CATEGORY_SYMBOLS: Record<Category, string> = {
  feature: "⚡",
  bug: "🔴",
  thought: "💭",
  default: "›",
};

const CATEGORY_CLASSES: Record<Category, string> = {
  feature: "cat-feature",
  bug: "cat-bug",
  thought: "cat-thought",
  default: "cat-default",
};

export default function ProjectPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [project, setProject] = useState<Project | null>(null);
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState<Category | "all">("all");
  const [showHelp, setShowHelp] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [time, setTime] = useState("");

  // Load project from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("brainstormer-projects");
    if (stored) {
      const projects: Project[] = JSON.parse(stored);
      const found = projects.find((p) => p.id === projectId);
      if (found) {
        setProject(found);
      } else {
        router.push("/");
      }
    } else {
      router.push("/");
    }
  }, [projectId, router]);

  // Save project to localStorage
  useEffect(() => {
    if (!project) return;
    const stored = localStorage.getItem("brainstormer-projects");
    if (stored) {
      const projects: Project[] = JSON.parse(stored);
      const updated = projects.map((p) => (p.id === projectId ? project : p));
      localStorage.setItem("brainstormer-projects", JSON.stringify(updated));
    }
  }, [project, projectId]);

  // Update time
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString("en-US", { hour12: false }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === "Escape") {
        inputRef.current?.blur();
        setShowHelp(false);
      }
      if (e.key === "?" && document.activeElement !== inputRef.current) {
        e.preventDefault();
        setShowHelp((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const parseCategory = (text: string): { category: Category; content: string } => {
    for (const [prefix, category] of Object.entries(CATEGORY_PREFIXES)) {
      if (text.toLowerCase().startsWith(prefix)) {
        return { category, content: text.slice(prefix.length).trim() };
      }
    }
    return { category: "default", content: text };
  };

  const addIdea = useCallback(() => {
    if (!input.trim() || !project) return;
    const { category, content } = parseCategory(input);
    const newIdea: Idea = {
      id: crypto.randomUUID(),
      content,
      category,
      timestamp: Date.now(),
    };
    setProject((prev) =>
      prev ? { ...prev, ideas: [newIdea, ...prev.ideas] } : prev
    );
    setInput("");
  }, [input, project]);

  const deleteIdea = (id: string) => {
    setProject((prev) =>
      prev ? { ...prev, ideas: prev.ideas.filter((idea) => idea.id !== id) } : prev
    );
  };

  const toggleExpand = (id: string) => {
    setProject((prev) =>
      prev
        ? {
            ...prev,
            ideas: prev.ideas.map((idea) =>
              idea.id === id ? { ...idea, expanded: !idea.expanded } : idea
            ),
          }
        : prev
    );
  };

  const filteredIdeas = project?.ideas.filter(
    (idea) => filter === "all" || idea.category === filter
  ) ?? [];

  const formatTimestamp = (ts: number) => {
    const date = new Date(ts);
    return date.toLocaleString("en-US", {
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  if (!project) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-[#00ff00] font-mono flex items-center justify-center">
        <span className="text-[#3a3a3a]">loading...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#00ff00] font-mono crt-flicker">
      <div className="matrix-bg" />

      {/* Header */}
      <header className="border-b border-[#2a2a2a] p-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-[#3a3a3a] hover:text-[#00ff00] transition-colors"
            >
              ←
            </Link>
            <span className="text-xl text-glow">$</span>
            <h1 className="text-xl tracking-wider text-green-500">{project.name}_</h1>
            <span className="cursor-blink text-xl">▊</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-[#3a3a3a]">
            <span>{project.ideas.length} ideas</span>
            <span className="text-[#00ff00]">{time}</span>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-4xl mx-auto p-4 pb-16">
        {/* Input area */}
        <div className="mb-6 p-4 bg-[#0f0f0f] border border-[#2a2a2a] rounded">
          <div className="flex items-center gap-2 text-sm text-[#3a3a3a] mb-2">
            <span>~/{project.name}</span>
            <span className="text-[#00ff00]">›</span>
            <span className="text-[#00ffff]">capture</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#00ff00]">›</span>
            <div className="flex-1 relative">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addIdea()}
                placeholder="type your idea... (feat: | bug: | think:)"
                className="terminal-input w-full bg-transparent border-none outline-none caret-[#00ff00] text-transparent"
                style={{ caretColor: '#00ff00' }}
                autoFocus
              />
              <div className="absolute inset-0 pointer-events-none flex items-center">
                {(() => {
                  if (!input) {
                    return <span className="text-[#2a2a2a]">type your idea... (feat: | bug: | think:)</span>;
                  }
                  
                  const featMatch = input.match(/^(feat:)(\s*.*)$/i);
                  const bugMatch = input.match(/^(bug:)(\s*.*)$/i);
                  const thinkMatch = input.match(/^(think:)(\s*.*)$/i);
                  
                  if (featMatch) {
                    return (
                      <>
                        <span className="text-[#00ff00]">{featMatch[1]}</span>
                        <span className="text-neutral-400">{featMatch[2]}</span>
                      </>
                    );
                  } else if (bugMatch) {
                    return (
                      <>
                        <span className="text-[#00ff00]">{bugMatch[1]}</span>
                        <span>   </span>
                        <span className="text-neutral-400">{bugMatch[2]}</span>
                      </>
                    );
                  } else if (thinkMatch) {
                    return (
                      <>
                        <span className="text-[#00ff00]">{thinkMatch[1]}</span>
                        <span className="text-neutral-400">{thinkMatch[2]}</span>
                      </>
                    );
                  } else {
                    return <span className="text-[#00ff00]">{input}</span>;
                  }
                })()}
              </div>
            </div>
            <button
              onClick={addIdea}
              className="px-3 py-1 text-sm border border-[#2a2a2a] hover:border-[#00ff00] hover:text-glow transition-all"
            >
              [enter]
            </button>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-4 mb-4 text-sm border-b border-[#1a1a1a] pb-2">
          {(["all", "feature", "bug", "thought"] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-2 py-1 transition-all ${
                filter === cat
                  ? `${cat === "all" ? "text-[#00ff00]" : CATEGORY_CLASSES[cat]} text-glow border-b border-current`
                  : "text-[#3a3a3a] hover:text-[#5a5a5a]"
              }`}
            >
              {cat === "all" ? "*" : CATEGORY_SYMBOLS[cat]} {cat}
            </button>
          ))}
        </div>

        {/* Ideas list */}
        <div className="space-y-2">
          {filteredIdeas.length === 0 ? (
            <div className="text-center py-12 text-[#2a2a2a]">
              <pre className="text-xs">
{`
    _____
   /     \\
  | () () |
   \\  ^  /
    |||||
    |||||
`}
              </pre>
              <p className="mt-4">no ideas yet. start typing above.</p>
              <p className="text-xs mt-2">press ? for help</p>
            </div>
          ) : (
            filteredIdeas.map((idea) => (
              <div
                key={idea.id}
                className="idea-card p-3 bg-[#0f0f0f] rounded group"
                onClick={() => toggleExpand(idea.id)}
              >
                <div className="flex items-start gap-3">
                  <span className={`${CATEGORY_CLASSES[idea.category]} text-lg`}>
                    {CATEGORY_SYMBOLS[idea.category]}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`${
                        idea.expanded ? "" : "truncate"
                      } cursor-pointer text-yellow-500`}
                    >
                      {idea.content}
                    </p>
                    <div className="flex items-center gap-4 mt-1 text-xs text-[#3a3a3a]">
                      <span>{formatTimestamp(idea.timestamp)}</span>
                      <span className={CATEGORY_CLASSES[idea.category]}>
                        #{idea.category}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteIdea(idea.id)}
                    className="opacity-0 group-hover:opacity-100 text-[#3a3a3a] hover:text-[#ff0055] transition-all text-sm"
                  >
                    [rm]
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      {/* Help modal */}
      {showHelp && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
          onClick={() => setShowHelp(false)}
        >
          <div
            className="bg-[#0f0f0f] border border-[#2a2a2a] p-6 max-w-md w-full mx-4 rounded"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg mb-4 text-glow">// keyboard shortcuts</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#3a3a3a]">focus input</span>
                <kbd className="text-[#00ffff]">/</kbd>
              </div>
              <div className="flex justify-between">
                <span className="text-[#3a3a3a]">submit idea</span>
                <kbd className="text-[#00ffff]">enter</kbd>
              </div>
              <div className="flex justify-between">
                <span className="text-[#3a3a3a]">blur / close</span>
                <kbd className="text-[#00ffff]">esc</kbd>
              </div>
              <div className="flex justify-between">
                <span className="text-[#3a3a3a]">toggle help</span>
                <kbd className="text-[#00ffff]">?</kbd>
              </div>
            </div>
            <h2 className="text-lg mt-6 mb-4 text-glow">// prefixes</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="cat-feature">feat:</span>
                <span className="text-[#3a3a3a]">feature ideas</span>
              </div>
              <div className="flex justify-between">
                <span className="cat-bug">bug:</span>
                <span className="text-[#3a3a3a]">bugs to fix</span>
              </div>
              <div className="flex justify-between">
                <span className="cat-thought">think:</span>
                <span className="text-[#3a3a3a]">random thoughts</span>
              </div>
            </div>
            <button
              onClick={() => setShowHelp(false)}
              className="mt-6 w-full py-2 border border-[#2a2a2a] hover:border-[#00ff00] transition-all"
            >
              [close]
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 border-t border-[#1a1a1a] bg-[#0a0a0a] p-2">
        <div className="max-w-4xl mx-auto flex justify-between text-xs text-[#2a2a2a]">
          <span>press / to focus • ? for help</span>
          <span>localStorage:active</span>
        </div>
      </footer>
    </div>
  );
}