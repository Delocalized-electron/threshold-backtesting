import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react';
import { usePress } from '../hooks/usePress';

/* Buttons that move like physical keys. The dark base never moves, only the face
   does; see .key in base.css. */

const names = (...list: (string | false | undefined)[]) => list.filter(Boolean).join(' ');

interface KeyLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  look?: 'main' | 'sun';
  large?: boolean;
}

export function KeyLink({ look, large, className, children, ...rest }: KeyLinkProps) {
  const press = usePress();
  return (
    <a
      {...rest}
      {...press.handlers}
      className={names(
        'key',
        look && `key-${look}`,
        large && 'key-hero',
        className,
        press.isDown && 'is-down',
      )}
      style={press.style}
    >
      <span className="key-face">{children}</span>
    </a>
  );
}

export function KeyButton({
  className,
  style,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  const press = usePress();
  return (
    <button
      type="button"
      {...rest}
      {...press.handlers}
      className={names('key', className, press.isDown && 'is-down')}
      style={{ ...style, ...press.style }}
    >
      <span className="key-face">{children}</span>
    </button>
  );
}
