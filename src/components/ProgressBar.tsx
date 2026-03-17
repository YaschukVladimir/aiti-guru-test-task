type ProgressBarProps = {
  active: boolean;
};

export const ProgressBar = ({ active }: ProgressBarProps) => (
  <div className={`progress-shell${active ? ' is-active' : ''}`} aria-hidden={!active}>
    <div className="progress-bar" />
  </div>
);
