import type { Card } from "@/lib/kanban";

type KanbanCardPreviewProps = {
  card: Card;
};

export const KanbanCardPreview = ({ card }: KanbanCardPreviewProps) => {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-indigo-300 bg-white p-4 shadow-xl ring-2 ring-indigo-500/20">
      <div className="flex items-center justify-between">
        {card.subject && (
          <span
            className="rounded-md px-2 py-0.5 text-[10px] font-bold uppercase"
            style={{
              backgroundColor: `${card.subjectColor || "#6366F1"}20`,
              color: card.subjectColor || "#6366F1",
            }}
          >
            {card.subject}
          </span>
        )}
        {card.estimatedMinutes && (
          <span className="text-[11px] font-medium text-gray-500">
            ⏱️ {card.estimatedMinutes}m
          </span>
        )}
      </div>
      <h3 className="text-sm font-semibold text-gray-900">{card.title}</h3>
      {card.details && (
        <p className="text-xs text-gray-500 line-clamp-2">{card.details}</p>
      )}
    </div>
  );
};
