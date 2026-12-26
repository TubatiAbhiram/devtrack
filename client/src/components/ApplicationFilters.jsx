import { useCallback } from 'react';
import { SORT_OPTIONS, STATUSES } from '../utils/applicationOptions.js';
import SearchInput from './SearchInput.jsx';

export default function ApplicationFilters({ filters, onChange }) {
  const handleSearch = useCallback((search) => onChange('search', search), [onChange]);

  return (
    <div className="filters" role="search">
      <label className="filters__search">
        Search
        <SearchInput value={filters.search} onChange={handleSearch} />
      </label>
      <label>
        Status
        <select value={filters.status} onChange={(event) => onChange('status', event.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((status) => <option key={status}>{status}</option>)}
        </select>
      </label>
      <label>
        Sort by
        <select value={filters.sort} onChange={(event) => onChange('sort', event.target.value)}>
          {SORT_OPTIONS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
    </div>
  );
}
