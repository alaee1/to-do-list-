export default function FilterBar({ filters, setFilters }) {
  return (
    <div className="filter-bar">
      <div className="filter-group">
        {["all", "pending", "completed"].map((status) => (
          <button
            key={status}
            className={`filter-pill ${filters.status === status ? "active" : ""}`}
            onClick={() => setFilters((f) => ({ ...f, status }))}
          >
            {status === "all" ? "All" : status === "pending" ? "Pending" : "Completed"}
          </button>
        ))}
      </div>

      <select
        value={filters.priority || ""}
        onChange={(e) => setFilters((f) => ({ ...f, priority: e.target.value }))}
      >
        <option value="">Any priority</option>
        <option value="LOW">🟢 Low</option>
        <option value="MEDIUM">🟡 Medium</option>
        <option value="HIGH">🔴 High</option>
      </select>

      <input
        type="text"
        placeholder="Filter by category..."
        value={filters.category || ""}
        onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
      />
    </div>
  );
}
