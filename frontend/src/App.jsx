import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { api } from "./api.js";
import AuthForm from "./components/AuthForm.jsx";
import TaskForm from "./components/TaskForm.jsx";
import TaskItem from "./components/TaskItem.jsx";
import FilterBar from "./components/FilterBar.jsx";
import SearchSortBar from "./components/SearchSortBar.jsx";
import ProgressRing from "./components/ProgressRing.jsx";
import CatMascot from "./components/CatMascot.jsx";
import Toast from "./components/Toast.jsx";
import ScallopEdge from "./components/ScallopEdge.jsx";
import StickerStar from "./components/StickerStar.jsx";
import PolaroidFrame from "./components/PolaroidFrame.jsx";
import Diary from "./components/Diary.jsx";
import BackgroundDecor from "./components/BackgroundDecor.jsx";

const PRIORITY_RANK = { HIGH: 0, MEDIUM: 1, LOW: 2 };

export default function App() {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ status: "all", priority: "", category: "" });
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("smart");
  const [error, setError] = useState("");
  const [tab, setTab] = useState("tasks"); // "tasks" | "diary"

  // Tasks staged for deletion (still visible, faded, until the undo window closes)
  const [pendingDeleteIds, setPendingDeleteIds] = useState(new Set());
  const [toast, setToast] = useState(null);
  const deleteTimers = useRef({});

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const query = {};
      if (filters.status !== "all") query.status = filters.status;
      if (filters.priority) query.priority = filters.priority;
      if (filters.category) query.category = filters.category;
      const data = await api.getTasks(query);
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    if (user) loadTasks();
  }, [user, loadTasks]);

  // Keyboard shortcut: press "n" anywhere (outside an input) to jump to the new-task field
  useEffect(() => {
    function handleKeyDown(e) {
      const tag = document.activeElement?.tagName;
      const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      if (!typing && e.key === "n") {
        e.preventDefault();
        document.getElementById("new-task-title")?.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function handleAuth(result) {
    localStorage.setItem("token", result.token);
    localStorage.setItem("user", JSON.stringify(result.user));
    setUser(result.user);
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setTasks([]);
  }

  async function handleCreate(task) {
    try {
      const created = await api.createTask(task);
      setTasks((t) => [created, ...t]);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggle(id) {
    // optimistic update so the checkbox feels instant
    setTasks((t) => t.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task)));
    try {
      await api.toggleTask(id);
    } catch (err) {
      setError(err.message);
      loadTasks(); // roll back to server truth if it failed
    }
  }

  async function handleEdit(id, updates) {
    try {
      const updated = await api.updateTask(id, updates);
      setTasks((t) => t.map((task) => (task.id === id ? updated : task)));
    } catch (err) {
      setError(err.message);
    }
  }

  // Delete with a 4s undo window instead of deleting immediately
  function handleDelete(id) {
    setPendingDeleteIds((s) => new Set(s).add(id));
    setToast({
      id,
      message: "Task deleted",
      actionLabel: "Undo",
    });

    deleteTimers.current[id] = setTimeout(async () => {
      try {
        await api.deleteTask(id);
        setTasks((t) => t.filter((task) => task.id !== id));
      } catch (err) {
        setError(err.message);
      }
      setPendingDeleteIds((s) => {
        const next = new Set(s);
        next.delete(id);
        return next;
      });
      delete deleteTimers.current[id];
    }, 4000);
  }

  function undoDelete(id) {
    clearTimeout(deleteTimers.current[id]);
    delete deleteTimers.current[id];
    setPendingDeleteIds((s) => {
      const next = new Set(s);
      next.delete(id);
      return next;
    });
    setToast(null);
  }

  const visibleTasks = useMemo(() => {
    let list = tasks; // tasks pending delete stay in the list so they can animate out
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (t) => t.title.toLowerCase().includes(q) || t.description?.toLowerCase().includes(q)
      );
    }

    const sorted = [...list];
    switch (sortBy) {
      case "dueDate":
        sorted.sort((a, b) => {
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate) - new Date(b.dueDate);
        });
        break;
      case "priority":
        sorted.sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);
        break;
      case "created":
        sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case "alpha":
        sorted.sort((a, b) => a.title.localeCompare(b.title));
        break;
      default: // "smart": pending first, then priority, then soonest due date
        sorted.sort((a, b) => {
          if (a.completed !== b.completed) return a.completed ? 1 : -1;
          if (PRIORITY_RANK[a.priority] !== PRIORITY_RANK[b.priority])
            return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate) - new Date(b.dueDate);
        });
    }
    return sorted;
  }, [tasks, pendingDeleteIds, search, sortBy]);

  if (!user) {
    return (
      <>
        <BackgroundDecor />
        <div className="page-wrap">
          <AuthForm onAuth={handleAuth} />
        </div>
      </>
    );
  }

  const total = tasks.length;
  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <>
      <BackgroundDecor />
      <div className="page-wrap">
      <div className="app-card app-card-wide">
        <ScallopEdge color="#ff6fa5" />
        <StickerStar className="app-star" />

        <div className="logout-row">
          <button className="btn-secondary" onClick={handleLogout}>
            Log out
          </button>
        </div>

        <header className="app-header">
          <div className="header-text">
            <p className="eyebrow">✿ your cute little life, organized</p>
            <h1>{tab === "tasks" ? "To do list" : "My diary"}</h1>
            <p className="subtitle">
              {tab === "tasks"
                ? `Hi ${user.name} · ${total - completedCount} pending, ${completedCount} done`
                : `Hi ${user.name} · write down how today went`}
            </p>
            {tab === "tasks" && <ProgressRing total={total} completed={completedCount} />}
          </div>
          <PolaroidFrame>
            <CatMascot />
          </PolaroidFrame>
        </header>

        <div className="tab-row">
          <button className={`tab-btn ${tab === "tasks" ? "active" : ""}`} onClick={() => setTab("tasks")}>
            ✓ Tasks
          </button>
          <button className={`tab-btn ${tab === "diary" ? "active" : ""}`} onClick={() => setTab("diary")}>
            📔 Diary
          </button>
        </div>

        {error && <p className="error-text">{error}</p>}

        {tab === "tasks" ? (
          <>
            <TaskForm onSubmit={handleCreate} />
            <p className="kbd-hint">
              Tip: press <kbd>n</kbd> to jump straight to the new-task field
            </p>

            <FilterBar filters={filters} setFilters={setFilters} />
            <SearchSortBar search={search} setSearch={setSearch} sortBy={sortBy} setSortBy={setSortBy} />

            {loading ? (
              <ul className="task-list">
                {[1, 2, 3].map((i) => (
                  <li key={i} className="task-item skeleton" />
                ))}
              </ul>
            ) : visibleTasks.length === 0 ? (
              <p className="empty-state">
                {search ? "No tasks match your search 🔍" : "Nothing here yet — add your first task! 🎀"}
              </p>
            ) : (
              <ul className="task-list">
                {visibleTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    removing={pendingDeleteIds.has(task.id)}
                    onToggle={handleToggle}
                    onDelete={handleDelete}
                    onEdit={handleEdit}
                  />
                ))}
              </ul>
            )}
          </>
        ) : (
          <Diary />
        )}
      </div>

      {toast && (
        <Toast
          message={toast.message}
          actionLabel={toast.actionLabel}
          onAction={() => undoDelete(toast.id)}
          onDismiss={() => setToast(null)}
        />
      )}
      </div>
    </>
  );
}
