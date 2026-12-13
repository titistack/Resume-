export default function SectionHead({ eyebrow, title, description, action, id }) {
  return (
    <div className="section-head">
      <div className="section-head__copy">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2 className="h2" id={id}>
          {title}
        </h2>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}
