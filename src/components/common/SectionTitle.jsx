export default function SectionTitle({ eyebrow, title, description, action, centered = false, light = false }) {
  return (
    <div className={`section-heading ${centered ? 'section-heading-center' : ''} ${light ? 'section-heading-light' : ''}`}>
      <div>
        {eyebrow && <span className="eyebrow"><span className="eyebrow-line" />{eyebrow}</span>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="section-heading-action">{action}</div>}
    </div>
  );
}