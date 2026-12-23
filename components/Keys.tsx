import { Fragment } from 'react';

/** Key caps for a shortcut such as "Shift Cmd 1". */
export function Keys({ children }: { children: string }) {
  return children.split(' ').map((key, i) => (
    <Fragment key={key}>
      {i > 0 && ' '}
      <kbd>{key}</kbd>
    </Fragment>
  ));
}
