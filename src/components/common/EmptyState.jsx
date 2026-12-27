import { SearchX } from 'lucide-react';

export default function EmptyState({ title = 'Nothing found out here', description = 'Try a different search or filter to keep exploring.', action }) {
  return <div className="empty-state"><SearchX size={36} strokeWidth={1.2} /><h3>{title}</h3><p>{description}</p>{action}</div>;
}