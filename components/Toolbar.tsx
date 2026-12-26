import type { ReactNode, Ref } from 'react';

const Icon = ({ children, fill }: { children: ReactNode; fill?: boolean }) => (
  <svg
    viewBox="0 0 20 20"
    fill={fill ? 'currentColor' : 'none'}
    stroke={fill ? 'none' : 'currentColor'}
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {children}
  </svg>
);

// In the order of TOOLS in the app's src/drawing.rs.
const TOOLS = {
  select: <Icon fill><path d="M5 2.5v13l3.3-3 2.1 4.8 2-.9-2.1-4.7h4.4z" /></Icon>,
  arrow: <Icon><path d="M4.5 15.5l11-11M7.5 4.5h8v8" /></Icon>,
  rectangle: <Icon><rect x="2.5" y="4.5" width="15" height="11" rx="2" /></Icon>,
  pen: <Icon><path d="M3 12c2-6 5-8 6-6s-4 8-2 9 5-7 7-6-2 5 0 6 2-1 3-2" /></Icon>,
  text: <span>Aa</span>,
  hide: <Icon fill><rect x="2.5" y="4.5" width="15" height="11" rx="2" /></Icon>,
  crop: <Icon><path d="M5.5 2v12.5H18M2 5.5h12.5V18" /></Icon>,
  read: (
    <Icon>
      <path d="M2.5 6V3.5H5M15 3.5h2.5V6M17.5 14v2.5H15M5 16.5H2.5V14M6 7.5h8M6 10h8M6 12.5h5" />
    </Icon>
  ),
};

export type Tool = keyof typeof TOOLS;

/** The title bar of the app's window in the illustrations. Its size follows the font size. */
export function Toolbar({
  size,
  sizeRef,
  tool = 'select',
}: {
  size?: string;
  sizeRef?: Ref<HTMLSpanElement>;
  tool?: Tool;
}) {
  return (
    <div className="toolbar">
      <i />
      <div className="title">
        <strong>Jhotpot</strong>
        <span ref={sizeRef}>{size}</span>
      </div>
      <div className="tools">
        {Object.entries(TOOLS).map(([name, icon]) => (
          <b key={name} data-on={name === tool || undefined}>
            {icon}
          </b>
        ))}
      </div>
      <div className="actions-bar">
        <Icon><path d="M7 4L3.5 7.5 7 11M4 7.5h8a4 4 0 0 1 0 8H8" /></Icon>
        <Icon><path d="M13 4l3.5 3.5L13 11M16 7.5H8a4 4 0 0 0 0 8h4" /></Icon>
        <Icon><path d="M3.5 5.5h13M8 5.3V3.5h4v1.8M5 5.5l.8 11h8.4l.8-11M8.5 8.5v5M11.5 8.5v5" /></Icon>
        <span>
          <Icon><path d="M6 7.5H3.5v9h13v-9H14M10 2.5v9M7 8.8l3 3 3-3" /></Icon>
          <Icon><path d="M6 8.5l4 4 4-4" /></Icon>
        </span>
        <em>Copy</em>
      </div>
    </div>
  );
}
