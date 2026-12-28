const icons = [
  "M6 11h12v9H6z M8 11V8a4 4 0 0 1 8 0v3",
  "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z M9 12l2 2 4-4",
  "M3 5h18v14H3z M7 9l3 3-3 3 M13 15h4",
  "M5 9h14v10H5z M12 9V5 M10 4h4 M9 13v1 M15 13v1 M9 17h6",
];

export default function Background() {
  return (
    <div className="bg-icons" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => (
        <svg key={i} viewBox="0 0 24 24"
          style={{ left: `${(i * 37) % 95}%`, top: `${(i * 53) % 90}%`, animationDelay: `-${i * 2}s` }}>
          <path d={icons[i % 4]} />
        </svg>
      ))}
    </div>
  );
}
