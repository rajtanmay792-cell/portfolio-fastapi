from typing import Literal
from pydantic import BaseModel, ConfigDict, EmailStr, Field, HttpUrl

class Clean(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

class ProjectIn(Clean):
    title: str = Field(min_length=2, max_length=100)
    description: str = Field(min_length=10, max_length=2000)
    category: Literal["Full stack", "Front end", "Back end"]
    tech: list[str] = Field(default_factory=list, max_length=12)
    live: HttpUrl | None = None
    code: HttpUrl | None = None
    featured: bool = True
    order: int = 10

class Project(ProjectIn):
    id: str
    likes: int = 0
    views: int = 0

class ContactIn(Clean):
    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    message: str = Field(min_length=5, max_length=2000)

class Count(BaseModel):
    count: int
