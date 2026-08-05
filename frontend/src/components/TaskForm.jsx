import { useState } from "react";

const emptyTask = { title: "", description: "", priority: "MEDIUM", category: "", dueDate: "" };

export default function TaskForm({ onSubmit, initialTask, onCancel }) {
  const [task, setTask] = useState(initialTask || emptyTask);

  function handleChange(field, value) {
    setTask((t) => ({ ...t, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!task.title.trim()) return;
    onSubmit(task);
    if (!initialTask) setTask(emptyTask); // reset only when creating, not editing
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <input
        id={initialTask ? undefined : "new-task-title"}
        type="text"
        placeholder="What do you need to do? ✏️"
        value={task.title}
        onChange={(e) => handleChange("title", e.target.value)}
        required
      />
      <textarea
        placeholder="Details (optional)"
        value={task.description || ""}
        onChange={(e) => handleChange("description", e.target.value)}
        rows={2}
      />

      <div className="task-form-row">
        <select value={task.priority} onChange={(e) => handleChange("priority", e.target.value)}>
          <option value="LOW">🟢 Low</option>
          <option value="MEDIUM">🟡 Medium</option>
          <option value="HIGH">🔴 High</option>
        </select>

        <input
          type="text"
          placeholder="Category (e.g. Work)"
          value={task.category || ""}
          onChange={(e) => handleChange("category", e.target.value)}
        />

        <input
          type="date"
          value={task.dueDate ? task.dueDate.substring(0, 10) : ""}
          onChange={(e) => handleChange("dueDate", e.target.value)}
        />
      </div>

      <div className="task-form-actions">
        <button type="submit" className="btn-primary">
          {initialTask ? "Save changes" : "Add task ✨"}
        </button>
        {onCancel && (
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
