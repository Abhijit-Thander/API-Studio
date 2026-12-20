interface Item {
  id: string;
  label: string;
  count?: number;
}

interface Props {
  items: Item[];
  active: string;
  onChange: (id: string) => void;
}

export default function Tabs({ items, active, onChange }: Props) {
  return (
    <div className="flex gap-1 border-b border-line">
      {items.map((i) => {
        const isActive = i.id === active;
        return (
          <button
            key={i.id}
            onClick={() => onChange(i.id)}
            className={`relative h-9 px-3 transition-colors ${
              isActive ? "text-fg" : "text-muted hover:text-fg"
            }`}
          >
            {i.label}
            {!!i.count && (
              <span className="ml-1.5 rounded bg-brand/15 px-1 text-[10px] text-brand">
                {i.count}
              </span>
            )}
            {isActive && (
              <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand" />
            )}
          </button>
        );
      })}
    </div>
  );
}
