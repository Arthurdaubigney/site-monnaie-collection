import type { ReactNode } from 'react';

/** Re-monté à chaque navigation : transition douce entre les pages (CSS seul, 350 ms). */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
