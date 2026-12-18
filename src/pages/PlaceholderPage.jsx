export default function PlaceholderPage({ title }) {
  return (
    <div className="flex flex-col items-center justify-center border hairline bg-white/40 px-6 py-24 text-center">
      <span className="star-mark mb-4 text-2xl text-brass" />
      <p className="font-display text-lg text-ink">{title}</p>
      <p className="mt-1.5 max-w-sm text-sm text-ink/60">
        This module hasn't been built yet. Share its fields and rules and it'll go
        here.
      </p>
    </div>
  )
}
