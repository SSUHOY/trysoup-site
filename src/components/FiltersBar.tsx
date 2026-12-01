export interface FiltersBarProps {
  query: string
  status: string
  category: string
  tag: string
  statuses: string[]
  categories: string[]
  tags: string[]
  onQueryChange: (value: string) => void
  onStatusChange: (value: string) => void
  onCategoryChange: (value: string) => void
  onTagChange: (value: string) => void
  onClear: () => void
}

export function FiltersBar({
  query,
  status,
  category,
  tag,
  statuses,
  categories,
  tags,
  onQueryChange,
  onStatusChange,
  onCategoryChange,
  onTagChange,
  onClear,
}: FiltersBarProps) {
  const hasActiveFilters = query !== '' || status !== '' || category !== '' || tag !== ''

  return (
    <form className="filters" role="search" onSubmit={(event) => event.preventDefault()}>
      <label className="filters__field filters__field--grow">
        <span className="filters__label">Search</span>
        <input
          className="filters__control"
          type="search"
          value={query}
          placeholder="Search projects"
          onChange={(event) => onQueryChange(event.target.value)}
        />
      </label>

      {statuses.length > 0 ? (
        <label className="filters__field">
          <span className="filters__label">Status</span>
          <select
            className="filters__control"
            value={status}
            onChange={(event) => onStatusChange(event.target.value)}
          >
            <option value="">All statuses</option>
            {statuses.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      {categories.length > 0 ? (
        <label className="filters__field">
          <span className="filters__label">Category</span>
          <select
            className="filters__control"
            value={category}
            onChange={(event) => onCategoryChange(event.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      {tags.length > 0 ? (
        <label className="filters__field">
          <span className="filters__label">Tag</span>
          <select
            className="filters__control"
            value={tag}
            onChange={(event) => onTagChange(event.target.value)}
          >
            <option value="">All tags</option>
            {tags.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      <button
        type="button"
        className="button filters__clear"
        onClick={onClear}
        disabled={!hasActiveFilters}
      >
        Clear
      </button>
    </form>
  )
}
