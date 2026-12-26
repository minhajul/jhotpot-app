'use client';

import { useEffect, useState } from 'react';

/** A block of commands with a button that copies them. */
export function Commands({ name, children }: { name: string; children: string }) {
  // The button only appears where copying is possible.
  const [label, setLabel] = useState<string>();

  useEffect(() => {
    if (navigator.clipboard) setLabel('Copy');
  }, []);

  const copy = async () => {
    const copied = await navigator.clipboard.writeText(children).then(
      () => true,
      () => false,
    );
    setLabel(copied ? 'Copied' : 'Not copied');
    setTimeout(() => setLabel('Copy'), 2000);
  };

  return (
    <div className="code">
      <pre tabIndex={0} aria-label={name}>
        <code>{children}</code>
      </pre>
      <button type="button" hidden={!label} onClick={copy}>
        {label ?? 'Copy'}
      </button>
    </div>
  );
}
