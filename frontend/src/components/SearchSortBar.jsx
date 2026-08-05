export default function SearchSortBar({ search, setSearch, sortBy, setSortBy }) {
  return (
    <div className="search-sort-bar">
      <div className="search-input-wrap">
        <span className="search-icon">🔍</span>
        <input
          id="task-search"
          type="text"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
        <option value="smart">Sort: Smart</option>
        <option value="dueDate">Sort: Due date</option>
        <option value="priority">Sort: Priority</option>
        <option value="created">Sort: Newest</option>
        <option value="alpha">Sort: A–Z</option>
      </select>
    </div>
  );
}
