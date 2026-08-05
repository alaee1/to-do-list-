import { useState } from "react";
import TaskForm from "./TaskForm.jsx";

const priorityEmoji = { LOW: "🟢", MEDIUM: "🟡", HIGH: "🔴" };

function dueInfo(dueDate, completed) {
  if (!dueDate || completed) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);
  const diffDays = Math.round((due - today) / 86400000);

  if (diffDays < 0) return { label: `📅 Overdue`, cls: "overdue" };
  if (diffDays === 0) return { label: "📅 Due today", cls: "due-today" };
  if (diffDays === 1) return { label: "📅 Due tomorrow", cls: "" };
  return { label: `📅 ${due.toLocaleDateString()}`, cls: "" };
}

export default function TaskItem({ task, onToggle, onDelete, onEdit, removing }) {
  const [isEditing, setIsEditing] = useState(false);
  const due = dueInfo(task.dueDate, task.completed);

  if (isEditing) {
    return (
      <li className="task-item editing">
        <TaskForm
          initialTask={{ ...task, dueDate: task.dueDate || "" }}
          onSubmit={(updates) => {
            onEdit(task.id, updates);
            setIsEditing(false);
          }}
          onCancel={() => setIsEditing(false)}
        />
      </li>
    );
  }

  return (
    <li
      className={`task-item priority-${task.priority?.toLowerCase()} ${task.completed ? "completed" : ""} ${
        removing ? "removing" : "entering"
      }`}
    >
      <label className="task-checkbox">
        <input type="checkbox" checked={task.completed} onChange={() => onToggle(task.id)} />
        <span className="checkmark" />
      </label>

      <div className="task-body">
        <div className="task-title-row">
          <span className="task-title">{task.title}</span>
          <span className="task-priority">{priorityEmoji[task.priority]}</span>
        </div>
        {task.description && <p className="task-desc">{task.description}</p>}
        <div className="task-meta">
          {task.category && <span className="chip">{task.category}</span>}
          {due && <span className={`chip due ${due.cls}`}>{due.label}</span>}
        </div>
      </div>

      <div className="task-actions">
        <button className="icon-btn" onClick={() => setIsEditing(true)} title="Edit">
          ✏️
        </button>
        <button className="icon-btn" onClick={() => onDelete(task.id)} title="Delete">
          🗑️
        </button>
      </div>
    </li>
  );
}
