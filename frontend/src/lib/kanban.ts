export type Card = {
  id: string;
  title: string;
  details: string;
  subject?: string;
  subjectColor?: string;
  estimatedMinutes?: number;
  dueDate?: string;
  isAiGenerated?: boolean;
};

export type Column = {
  id: string;
  title: string;
  cardIds: string[];
};

export type BoardData = {
  columns: Column[];
  cards: Record<string, Card>;
};

export const SUBJECT_OPTIONS = [
  { name: "CS 101", color: "#6366F1" },   // Indigo
  { name: "MATH 201", color: "#10B981" }, // Emerald
  { name: "LIT 105", color: "#F43F5E" },  // Rose
  { name: "PHYS 202", color: "#0EA5E9" }, // Sky
  { name: "HIST 110", color: "#F59E0B" }, // Amber
  { name: "Personal", color: "#8B5CF6" }, // Purple
];

export const initialData: BoardData = {
  columns: [
    {
      id: "col-planned",
      title: "Planned 🎯",
      cardIds: ["card-1", "card-2", "card-3"],
    },
    {
      id: "col-progress",
      title: "In Progress ⚡",
      cardIds: ["card-4", "card-5"],
    },
    {
      id: "col-completed",
      title: "Completed ✨",
      cardIds: ["card-6", "card-7"],
    },
  ],
  cards: {
    "card-1": {
      id: "card-1",
      title: "Algorithm Practice - Trees",
      details: "Solve 3 binary search tree practice problems on LeetCode.",
      subject: "CS 101",
      subjectColor: "#6366F1",
      estimatedMinutes: 45,
      dueDate: "Today 5 PM",
      isAiGenerated: true,
    },
    "card-2": {
      id: "card-2",
      title: "Eigenvalues Problem Set",
      details: "Complete Problems 4 through 12 in Chapter 5.",
      subject: "MATH 201",
      subjectColor: "#10B981",
      estimatedMinutes: 60,
      dueDate: "Tomorrow",
    },
    "card-3": {
      id: "card-3",
      title: "Outline Romanticism Essay",
      details: "Draft thesis statement and 3 supporting paragraph quotes.",
      subject: "LIT 105",
      subjectColor: "#F43F5E",
      estimatedMinutes: 30,
      dueDate: "In 3 days",
    },
    "card-4": {
      id: "card-4",
      title: "Lab Report - Projectile Motion",
      details: "Calculate uncertainties and format graph figures.",
      subject: "PHYS 202",
      subjectColor: "#0EA5E9",
      estimatedMinutes: 90,
      dueDate: "Today",
    },
    "card-5": {
      id: "card-5",
      title: "Review CS Midterm Flashcards",
      details: "Run 20 spaced-repetition cards on sorting algorithms.",
      subject: "CS 101",
      subjectColor: "#6366F1",
      estimatedMinutes: 20,
      isAiGenerated: true,
    },
    "card-6": {
      id: "card-6",
      title: "Submit Industrial Rev Response",
      details: "Turned in 500-word response paper on Canvas.",
      subject: "HIST 110",
      subjectColor: "#F59E0B",
      estimatedMinutes: 40,
      dueDate: "Yesterday",
    },
    "card-7": {
      id: "card-7",
      title: "Weekly Planning & Goal Sync",
      details: "Organized study schedule and upcoming assignment deadlines.",
      subject: "Personal",
      subjectColor: "#8B5CF6",
      estimatedMinutes: 15,
    },
  },
};

const isColumnId = (columns: Column[], id: string) =>
  columns.some((column) => column.id === id);

const findColumnId = (columns: Column[], id: string) => {
  if (isColumnId(columns, id)) {
    return id;
  }
  return columns.find((column) => column.cardIds.includes(id))?.id;
};

export const moveCard = (
  columns: Column[],
  activeId: string,
  overId: string
): Column[] => {
  const activeColumnId = findColumnId(columns, activeId);
  const overColumnId = findColumnId(columns, overId);

  if (!activeColumnId || !overColumnId) {
    return columns;
  }

  const activeColumn = columns.find((column) => column.id === activeColumnId);
  const overColumn = columns.find((column) => column.id === overColumnId);

  if (!activeColumn || !overColumn) {
    return columns;
  }

  const isOverColumn = isColumnId(columns, overId);

  if (activeColumnId === overColumnId) {
    if (isOverColumn) {
      const nextCardIds = activeColumn.cardIds.filter(
        (cardId) => cardId !== activeId
      );
      nextCardIds.push(activeId);
      return columns.map((column) =>
        column.id === activeColumnId
          ? { ...column, cardIds: nextCardIds }
          : column
      );
    }

    const oldIndex = activeColumn.cardIds.indexOf(activeId);
    const newIndex = activeColumn.cardIds.indexOf(overId);

    if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) {
      return columns;
    }

    const nextCardIds = [...activeColumn.cardIds];
    nextCardIds.splice(oldIndex, 1);
    nextCardIds.splice(newIndex, 0, activeId);

    return columns.map((column) =>
      column.id === activeColumnId
        ? { ...column, cardIds: nextCardIds }
        : column
    );
  }

  const activeIndex = activeColumn.cardIds.indexOf(activeId);
  if (activeIndex === -1) {
    return columns;
  }

  const nextActiveCardIds = [...activeColumn.cardIds];
  nextActiveCardIds.splice(activeIndex, 1);

  const nextOverCardIds = [...overColumn.cardIds];
  if (isOverColumn) {
    nextOverCardIds.push(activeId);
  } else {
    const overIndex = overColumn.cardIds.indexOf(overId);
    const insertIndex = overIndex === -1 ? nextOverCardIds.length : overIndex;
    nextOverCardIds.splice(insertIndex, 0, activeId);
  }

  return columns.map((column) => {
    if (column.id === activeColumnId) {
      return { ...column, cardIds: nextActiveCardIds };
    }
    if (column.id === overColumnId) {
      return { ...column, cardIds: nextOverCardIds };
    }
    return column;
  });
};

export const createId = (prefix: string) => {
  const randomPart = Math.random().toString(36).slice(2, 8);
  const timePart = Date.now().toString(36);
  return `${prefix}-${randomPart}${timePart}`;
};
