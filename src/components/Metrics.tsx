export function Metrics({ values }: { values: Record<string, string | number> }) {
  return (
    <dl className="metrics">
      {Object.entries(values).map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  )
}
