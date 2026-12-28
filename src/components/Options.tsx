export function Options<T extends string | number>({
  label,
  options,
  value,
  onChange,
  format,
}: {
  label: string
  options: readonly T[]
  value: T
  onChange: (value: T) => void
  format?: (value: T) => string
}) {
  return (
    <fieldset className="options">
      <legend>{label}</legend>
      <div>
        {options.map((v) => (
          <button key={v} aria-pressed={v === value} onClick={() => onChange(v)}>
            {format ? format(v) : v}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
