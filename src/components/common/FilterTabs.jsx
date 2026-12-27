export default function FilterTabs({ items, value, onChange, label = 'Filter results' }) {
  return (
    <div className="filter-tabs" role="group" aria-label={label}>
      {items.map((item) => <button key={item} type="button" className={value === item ? 'filter-tab active' : 'filter-tab'} aria-pressed={value === item} onClick={() => onChange(item)}>{item}</button>)}
    </div>
  );
}