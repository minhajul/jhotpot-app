/** Two lines in two frames that overlap. */
export function Headline({ one, two }: { one: string; two: string }) {
  return (
    <h1>
      <span className="one">
        <span>{one}</span>
      </span>{' '}
      <span className="two">
        <span>{two}</span>
      </span>
    </h1>
  );
}
