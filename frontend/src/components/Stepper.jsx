import './Stepper.css';

export default function Stepper({ steps, current }) {
  return (
    <div className="stepper">
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <div className="step" key={label}>
            <div
              className={
                'step-circle' +
                (done ? ' step-done' : '') +
                (active ? ' step-active' : '')
              }
            >
              {done ? '✓' : i + 1}
            </div>
            <span className={'step-label' + (active || done ? ' step-label-on' : '')}>
              {label}
            </span>
            {i < steps.length - 1 && (
              <div className={'step-line' + (done ? ' step-line-done' : '')} />
            )}
          </div>
        );
      })}
    </div>
  );
}
