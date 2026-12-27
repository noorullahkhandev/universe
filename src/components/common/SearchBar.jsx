import { Search as SearchIcon, X } from 'lucide-react';

export default function SearchBar({ value, onChange, placeholder = 'Search the cosmos...', autoFocus = false }) {
  return <div className="search-input-wrap"><SearchIcon size={21} strokeWidth={1.8} aria-hidden="true" /><input type="search" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} aria-label="Search UNIVERSE topics" autoFocus={autoFocus} />{value && <button type="button" aria-label="Clear search" onClick={() => onChange('')}><X size={18} /></button>}</div>;
}