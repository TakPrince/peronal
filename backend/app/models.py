from pydantic import BaseModel, Field


class Card(BaseModel):
    id: str
    title: str
    details: str = ""
    subject: str | None = None
    subjectColor: str | None = None
    estimatedMinutes: int | None = None
    dueDate: str | None = None
    isAiGenerated: bool | None = False


class Column(BaseModel):
    id: str
    title: str
    cardIds: list[str] = Field(default_factory=list)


class BoardData(BaseModel):
    columns: list[Column]
    cards: dict[str, Card]
