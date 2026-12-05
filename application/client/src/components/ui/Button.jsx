// The one button. With `to` it is a link that looks like a button.
import { Link } from 'react-router';

const VARIANTS = {
  primary: 'btn-primary',
  secondary: 'border-base-300 bg-base-100 hover:bg-base-200',
  ghost: 'btn-ghost',
  danger: 'btn-error',
  // Tinted row actions: one colour per kind of action.
  view: 'btn-soft btn-info',
  edit: 'btn-soft btn-warning',
  manage: 'btn-soft btn-success',
  'danger-soft': 'btn-soft btn-error',
};

export function Button({
  to,
  variant = 'primary',
  size,
  square = false,
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  children,
  ...rest
}) {
  const classes = [
    'btn',
    VARIANTS[variant],
    size === 'sm' && 'btn-sm',
    square && 'btn-square',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} className={classes} disabled={disabled || loading} {...rest}>
      {loading && <span className="loading loading-spinner loading-xs" aria-hidden />}
      {children}
    </button>
  );
}
