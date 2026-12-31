/// <reference types="vite/client" />
import 'react';

declare module 'react' {
  // Lets style={{ '--name': value }} set CSS variables
  interface CSSProperties {
    [variable: `--${string}`]: string | number | undefined;
  }
}
