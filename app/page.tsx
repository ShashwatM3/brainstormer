"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";

interface Todo {
  id: string;
  text: string;
  completed: boolean;
  timestamp: number;
}

interface Project {
  id: string;
  name: string;
  ideas: Idea[];
  createdAt: number;
}

interface Idea {
  id: string;
  content: string;
  category: "feature" | "bug" | "thought" | "default";
  timestamp: number;
}

type Item = Todo | Project;

export default function Home() {
  const [input, setInput] = useState("");
  const [todos, setTodos] = useState<Todo[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [time, setTime] = useState("");
  const [showHelp, setShowHelp] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem("brainstormer-todos");
    if (stored) setTodos(JSON.parse(stored));
    const storedProjects = localStorage.getItem("brainstormer-projects");
    if (storedProjects) setProjects(JSON.parse(storedProjects));
  }, []);

  useEffect(() => {
    localStorage.setItem("brainstormer-todos", JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    localStorage.setItem("brainstormer-projects", JSON.stringify(projects));
  }, [projects]);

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

  const parseInput = (text: string): { type: "todo" | "project" | null; content: string } => {
    const todoMatch = text.match(/^todo:\s*(.+)/i);
    if (todoMatch) {
      return { type: "todo", content: todoMatch[1].trim() };
    }
    
    const projectMatch = text.match(/^project:\s*(.+)/i);
    if (projectMatch) {
      return { type: "project", content: projectMatch[1].trim() };
    }
    
    return { type: null, content: text };
  };

  const addItem = useCallback(() => {
    if (!input.trim()) return;
    
    const { type, content } = parseInput(input);
    
    if (!type) {
      // Show error or hint
      return;
    }

    if (type === "todo") {
      const newTodo: Todo = {
        id: crypto.randomUUID(),
        text: content,
        completed: false,
        timestamp: Date.now(),
      };
      setTodos((prev) => [newTodo, ...prev]);
    } else if (type === "project") {
      const newProject: Project = {
        id: crypto.randomUUID(),
        name: content,
        ideas: [],
        createdAt: Date.now(),
      };
      setProjects((prev) => [newProject, ...prev]);
    }
    setInput("");
  }, [input]);

  const toggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  };

  const deleteProject = (id: string) => {
    setProjects((prev) => prev.filter((proj) => proj.id !== id));
  };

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

  // Combine and sort all items by timestamp
  const allItems: (Todo | Project)[] = [
    ...todos.map(t => ({ ...t, itemType: 'todo' as const })),
    ...projects.map(p => ({ ...p, itemType: 'project' as const }))
  ].sort((a, b) => {
    const aTime = 'timestamp' in a ? a.timestamp : a.createdAt;
    const bTime = 'timestamp' in b ? b.timestamp : b.createdAt;
    return bTime - aTime;
  });

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#00ff00] font-mono crt-flicker">
      <div className="matrix-bg" />

      {/* Header */}
      <header className="border-b border-[#2a2a2a] p-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl text-glow">$</span>
            <h1 className="text-xl tracking-wider">brainstormer_</h1>
            <span className="cursor-blink text-xl">▊</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-[#3a3a3a]">
            <span>{todos.length} todos</span>
            <span>{projects.length} projects</span>
            <span className="text-[#00ff00]">{time}</span>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-4xl mx-auto p-4 pb-16">
        {/* Input area */}
        <div className="mb-6 p-4 bg-[#0f0f0f] border border-[#2a2a2a] rounded">
          <div className="flex items-center gap-2 text-sm text-[#3a3a3a] mb-2">
            <span>~/brainstormer</span>
            <span className="text-[#00ff00]">›</span>
            <span className="text-[#00ffff]">new</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#00ff00]">›</span>
            <div className="flex-1 relative">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addItem()}
                placeholder="todo: or project: followed by your text..."
                className="terminal-input w-full bg-transparent border-none outline-none caret-[#00ff00] text-transparent"
                style={{ caretColor: '#00ff00' }}
                autoFocus
              />
              <div className="absolute inset-0 pointer-events-none flex items-center">
                {(() => {
                  if (!input) {
                    return <span className="text-[#2a2a2a]">todo: or project: followed by your text...</span>;
                  }
                  
                  const todoMatch = input.match(/^(todo:)(\s*.*)$/i);
                  const projectMatch = input.match(/^(project:)(\s*.*)$/i);
                  
                  if (todoMatch) {
                    return (
                      <>
                        <span className="text-[#00ff00]">{todoMatch[1]}</span>
                        <span className="text-neutral-400">{todoMatch[2]}</span>
                      </>
                    );
                  } else if (projectMatch) {
                    return (
                      <>
                        <span className="text-[#00ff00]">{projectMatch[1]}</span>
                        <span className="text-neutral-400">{projectMatch[2]}</span>
                      </>
                    );
                  } else {
                    return <span className="text-[#00ff00]">{input}</span>;
                  }
                })()}
              </div>
            </div>
            <button
              onClick={addItem}
              className="px-3 py-1 text-sm border border-[#2a2a2a] hover:border-[#00ff00] hover:text-glow transition-all"
            >
              [enter]
            </button>
          </div>
        </div>

        {/* Unified content display */}
        <div className="space-y-2">
          {allItems.length === 0 ? (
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
              <p className="mt-4">nothing here yet. start typing above.</p>
              <p className="text-xs mt-2">use "todo:" or "project:" prefixes</p>
              <p className="text-xs mt-1">press ? for help</p>
            </div>
          ) : (
            allItems.map((item) => {
              if ('itemType' in item && item.itemType === 'todo') {
                const todo = item as Todo & { itemType: 'todo' };
                return (
                  <div
                    key={todo.id}
                    className="idea-card p-3 bg-[#0f0f0f] rounded group flex items-start gap-3"
                  >
                    <button
                      onClick={() => toggleTodo(todo.id)}
                      className={`text-lg transition-colors ${
                        todo.completed ? "text-[#00ff00]" : "text-[#3a3a3a]"
                      }`}
                    >
                      {todo.completed ? "☑" : "☐"}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs text-[#ff8800] border border-[#ff8800] px-1.5 py-0.5 rounded">
                          TODO
                        </span>
                      </div>
                      <p
                        className={
                          todo.completed
                            ? "line-through text-[#3a3a3a]"
                            : "text-[#00ff00]"
                        }
                      >
                        {todo.text}
                      </p>
                      <span className="text-xs text-[#3a3a3a]">
                        {formatTimestamp(todo.timestamp)}
                      </span>
                    </div>
                    <button
                      onClick={() => deleteTodo(todo.id)}
                      className="opacity-0 group-hover:opacity-100 text-[#3a3a3a] hover:text-[#ff0055] transition-all text-sm"
                    >
                      [rm]
                    </button>
                  </div>
                );
              } else {
                const project = item as Project & { itemType: 'project' };
                return (
                  <Link
                    key={project.id}
                    href={`/project/${project.id}`}
                    className="idea-card block p-3 bg-[#0f0f0f] rounded group hover:border-[#00ff00] transition-all"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs text-[#00ffff] border border-[#00ffff] px-1.5 py-0.5 rounded">
                            PROJECT
                          </span>
                        </div>
                        <h3 className="text-[#00ff00] mb-1">
                          {project.name}
                        </h3>
                        <div className="flex items-center gap-4 text-xs text-[#3a3a3a]">
                          <span>{project.ideas.length} ideas</span>
                          <span>{formatTimestamp(project.createdAt)}</span>
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          deleteProject(project.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 text-[#3a3a3a] hover:text-[#ff0055] transition-all text-sm"
                      >
                        [rm]
                      </button>
                    </div>
                  </Link>
                );
              }
            })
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
                <span className="text-[#3a3a3a]">submit</span>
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
                <span className="text-[#ff8800]">todo:</span>
                <span className="text-[#3a3a3a]">create a todo</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#00ffff]">project:</span>
                <span className="text-[#3a3a3a]">create a project</span>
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