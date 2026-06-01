import './Section.css';

export default function Section({ title, dark, action, children, className = '' }) {
  return (
    <div className={'section ' + className}>
      {title && (
        <div className={'section-head' + (dark ? ' section-head-dark' : '')}>
          <span className="section-title">{title}</span>
          {action && <span className="section-action">{action}</span>}
        </div>
      )}
      <div className="section-body">{children}</div>
    </div>
  );
}
