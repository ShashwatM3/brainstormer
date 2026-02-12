"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";

interface Todo {
  id: string;
  content: string;
  completed: boolean;
  timestamp: number;
}

interface Project {
  id: string;
  name: string;
  timestamp: number;
  ideas: Array<{
    id: string;
    content: string;
    category: string;
    timestamp: number;
  }>;
}

type InputMode = "todo" | "project";

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [input, setInput] = useState("");
  const [inputMode, setInputMode] = useState<InputMode>("todo");
  const [showHelp, setShowHelp] = useState(false);
  const [activeTab, setActiveTab] = useState<"todos" | "projects">("todos");
  const inputRef = useRef<HTMLInputElement>(null);
  const [time, setTime] = useState("");

  // Load data from localStorage
  useEffect(() => {
    const storedTodos = localStorage.getItem("brainstormer_todos");
    const storedProjects = localStorage.getItem("brainstormer_projects");
    if (storedTodos) setTodos(JSON.parse(storedTodos));
    if (storedProjects) setProjects(JSON.parse(storedProjects));
  }, []);

  // Save todos to localStorage
  useEffect(() => {
    localStorage.setItem("brainstormer_todos", JSON.stringify(todos));
  }, [todos]);

  // Save projects to localStorage
  useEffect(() => {
    localStorage.setItem("brainstormer_projects", JSON.stringify(projects));
  }, [projects]);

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
      if (e.key === "Tab" && document.activeElement !== inputRef.current) {
        e.preventDefault();
        setInputMode((prev) => (prev === "todo" ? "project" : "todo"));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const addItem = useCallback(() => {
    if (!input.trim()) return;

    if (inputMode === "todo") {
      const newTodo: Todo = {
        id: crypto.randomUUID(),
        content: input.trim(),
        completed: false,
        timestamp: Date.now(),
      };
      setTodos((prev) => [newTodo, ...prev]);
    } else {
      const newProject: Project = {
        id: crypto.randomUUID(),
        name: input.trim(),
        timestamp: Date.now(),
        ideas: [],
      };
      setProjects((prev) => [newProject, ...prev]);
    }
    setInput("");
  }, [input, inputMode]);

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
    setProjects((prev) => prev.filter((project) => project.id !== id));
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

  const completedTodos = todos.filter((t) => t.completed).length;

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
            <span>~/</span>
            <span className="text-[#00ff00]">›</span>
            <span className="text-[#00ffff]">new</span>
          </div>
          <div className="flex items-center gap-2 mb-3">
            <button
              onClick={() => setInputMode("todo")}
              className={`px-3 py-1 text-sm border transition-all ${
                inputMode === "todo"
                  ? "border-[#ff8800] text-[#ff8800] text-glow"
                  : "border-[#2a2a2a] text-[#3a3a3a] hover:text-[#5a5a5a]"
              }`}
            >
              ☐ todo
            </button>
            <button
              onClick={() => setInputMode("project")}
              className={`px-3 py-1 text-sm border transition-all ${
                inputMode === "project"
                  ? "border-[#00ffff] text-[#00ffff] text-glow"
                  : "border-[#2a2a2a] text-[#3a3a3a] hover:text-[#5a5a5a]"
              }`}
            >
              ◈ project
            </button>
            <span className="text-xs text-neutral-700 ml-2">[tab to switch]</span>
          </div>
          <div className="flex items-center gap-2">
            <span className={inputMode === "todo" ? "text-[#ff8800]" : "text-[#00ffff]"}>
              {inputMode === "todo" ? "☐" : "◈"}
            </span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addItem()}
              placeholder={inputMode === "todo" ? "what needs to be done?" : "name your project..."}
              className="terminal-input flex-1 text-[#00ff00] placeholder:text-neutral-600 outline-none"
              autoFocus
            />
            <button
              onClick={addItem}
              className="px-3 py-1 text-sm border border-[#2a2a2a] hover:border-[#00ff00] hover:text-glow transition-all"
            >
              [enter]
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-4 text-sm border-b border-[#1a1a1a] pb-2">
          <button
            onClick={() => setActiveTab("todos")}
            className={`px-2 py-1 transition-all ${
              activeTab === "todos"
                ? "text-[#ff8800] text-glow border-b border-current"
                : "text-[#3a3a3a] hover:text-[#5a5a5a]"
            }`}
          >
            ☐ todos ({todos.length - completedTodos}/{todos.length})
          </button>
          <button
            onClick={() => setActiveTab("projects")}
            className={`px-2 py-1 transition-all ${
              activeTab === "projects"
                ? "text-[#00ffff] text-glow border-b border-current"
                : "text-[#3a3a3a] hover:text-[#5a5a5a]"
            }`}
          >
            ◈ projects ({projects.length})
          </button>
        </div>

        {/* Content */}
        <div className="space-y-2">
          {activeTab === "todos" ? (
            todos.length === 0 ? (
              <div className="text-center py-12 text-neutral-700">
                <pre className="text-xs">
{`
   ____
  |    |
  | ☐  |  no todos
  |____|  
`}
                </pre>
                <p className="mt-4">add a todo above to get started.</p>
              </div>
            ) : (
              todos.map((todo) => (
                <div
                  key={todo.id}
                  className="idea-card p-3 bg-[#0f0f0f] rounded group"
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => toggleTodo(todo.id)}
                      className={`text-lg transition-colors ${
                        todo.completed
                          ? "text-[#00ff00]"
                          : "text-[#ff8800] hover:text-[#ffaa44]"
                      }`}
                    >
                      {todo.completed ? "☑" : "☐"}
                    </button>
                    <div className="flex-1 min-w-0">
                      <p
                        className={`${
                          todo.completed ? "line-through text-[#3a3a3a]" : ""
                        }`}
                      >
                        {todo.content}
                      </p>
                      <div className="flex items-center gap-4 mt-1 text-xs text-[#3a3a3a]">
                        <span>{formatTimestamp(todo.timestamp)}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => deleteTodo(todo.id)}
                      className="opacity-0 group-hover:opacity-100 text-[#3a3a3a] hover:text-[#ff0055] transition-all text-sm"
                    >
                      [rm]
                    </button>
                  </div>
                </div>
              ))
            )
          ) : projects.length === 0 ? (
            <div className="text-center py-12 text-neutral-700">
              <pre className="text-xs">
{`
   ◈───◈
   │   │  no projects
   ◈───◈  
`}
              </pre>
              <p className="mt-4">create a project to capture ideas.</p>
            </div>
          ) : (
            projects.map((project) => (
              <Link
                key={project.id}
                href={`/project/${project.id}`}
                className="idea-card p-3 bg-[#0f0f0f] rounded group block hover:border-[#00ffff]"
              >
                <div className="flex items-start gap-3">
                  <span className="text-[#00ffff] text-lg">◈</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[#00ffff]">{project.name}</p>
                    <div className="flex items-center gap-4 mt-1 text-xs text-[#3a3a3a]">
                      <span>{formatTimestamp(project.timestamp)}</span>
                      <span>{project.ideas.length} ideas</span>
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
                  <span className="text-[#3a3a3a] group-hover:text-[#00ffff] transition-colors">
                    →
                  </span>
                </div>
              </Link>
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
                <span className="text-[#3a3a3a]">submit</span>
                <kbd className="text-[#00ffff]">enter</kbd>
              </div>
              <div className="flex justify-between">
                <span className="text-[#3a3a3a]">switch mode</span>
                <kbd className="text-[#00ffff]">tab</kbd>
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
            <h2 className="text-lg mt-6 mb-4 text-glow">// item types</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#ff8800]">☐ todo</span>
                <span className="text-[#3a3a3a]">tasks in your life</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#00ffff]">◈ project</span>
                <span className="text-[#3a3a3a]">ideas to explore</span>
              </div>
            </div>
            <h2 className="text-lg mt-6 mb-4 text-glow">// inside projects</h2>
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
        <div className="max-w-4xl mx-auto flex justify-between text-xs text-neutral-700">
          <span>press / to focus • ? for help</span>
          <span>localStorage:active</span>
        </div>
      </footer>
    </div>
  );
}
