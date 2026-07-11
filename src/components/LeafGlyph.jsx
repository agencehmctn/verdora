// src/components/LeafGlyph.jsx
export default function LeafGlyph({ className = "", pulse = true }) {
  return (
    <span className={`relative inline-flex ${className}`} aria-hidden="true">
      {pulse && (
        <span className="absolute inset-0 rounded-full bg-current opacity-40 animate-leaf-ping" />
      )}
      <span className="relative inline-block w-full h-full rounded-full bg-current animate-leaf-breathe" />
    </span>
  );
}