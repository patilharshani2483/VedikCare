import type { ComponentProps, ReactNode } from 'react';
import { Link } from 'react-router';
import { Icon } from './Icon';

type Variant = 'primary' | 'gold' | 'outline' | 'light' | 'ghost-light' | 'terra' | 'outline-light';
type Size = 'sm' | 'md' | 'lg';

interface Common {
  variant?: Variant;
  size?: Size;
  block?: boolean;
  arrow?: boolean;
  children: ReactNode;
  className?: string;
}

const cls = ({ variant = 'primary', size = 'md', block, className = '' }: Common) =>
  ['btn', variant !== 'primary' && `btn--${variant}`, size !== 'md' && `btn--${size}`, block && 'btn--block', className]
    .filter(Boolean)
    .join(' ');

const inner = (children: ReactNode, arrow?: boolean) => (
  <>
    <span>{children}</span>
    {arrow && <Icon name="arrow" className="icon--arrow" />}
  </>
);

/** Router link (internal paths, including hash links) styled as a button. */
export function ButtonLink({ to, ...p }: Common & { to: string } & Omit<ComponentProps<'a'>, 'href'>) {
  const { variant, size, block, arrow, children, className, ...rest } = p;
  const isExternal = /^(https?:|mailto:|tel:)/.test(to);
  if (isExternal)
    return (
      <a href={to} className={cls({ variant, size, block, className, children })} {...rest}>
        {inner(children, arrow)}
      </a>
    );
  return (
    <Link to={to} className={cls({ variant, size, block, className, children })} {...rest}>
      {inner(children, arrow)}
    </Link>
  );
}

export function Button(p: Common & ComponentProps<'button'>) {
  const { variant, size, block, arrow, children, className, type = 'button', ...rest } = p;
  return (
    <button type={type} className={cls({ variant, size, block, className, children })} {...rest}>
      {inner(children, arrow)}
    </button>
  );
}

export function TextLink({ to, children, className = '' }: { to: string; children: ReactNode; className?: string }) {
  return (
    <Link to={to} className={`link ${className}`}>
      {children}
      <Icon name="arrow" className="icon--arrow" />
    </Link>
  );
}
