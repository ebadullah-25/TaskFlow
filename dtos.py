from pydantic import BaseModel, Field, field_validator
from typing import Literal
from datetime import datetime
class app_Tasks(BaseModel):
    title: str = Field(min_length=1)
    description: str
    is_completed: bool
    priority: Literal["low", "medium", "high"] = "medium"
    due_date: datetime | None = None
    category: str | None = None

    @field_validator("title")
    @classmethod
    def validate_task(cls, value):
        if not value.strip():
            raise ValueError("Title cannot be empty or spaces")
        return value

class UserLogin(BaseModel):
    username: str
    password: str


class UserRegister(BaseModel):
    username: str
    email: str
    password: str








class TaskResponse (BaseModel):
    id : int
    title : str
    description: str | None = None
    is_completed : bool
    priority : str
    due_date: datetime | None = None
    category : str | None = None


class UpdateTask(BaseModel):
    title: str | None = Field(default=None, max_length=100)
    description: str | None = None
    is_completed: bool | None = None
    priority: Literal["low", "medium", "high"] | None = None
    due_date : datetime | None = None
    category : str | None = None

    @field_validator("title")
    @classmethod
    def update_task(cls, val):
        if val is not None and not val.strip():
            raise ValueError("Title cannot be empty or spaces")
        return val

class TaskCountResponse(BaseModel):
    total: int
    tasks: list[TaskResponse]