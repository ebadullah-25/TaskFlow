
from fastapi import FastAPI, Depends, HTTPException, Query
import jwt

from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer

from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy import case, or_

from datetime import datetime, timedelta
from pwdlib import PasswordHash

from database import get_db
from model import Task, User
from dtos import (
    app_Tasks,
    TaskResponse,
    UpdateTask,
    TaskCountResponse,
    UserLogin,
    UserRegister
)


SECRET_KEY = "your-secret-key-here"
ALGORITHM = "HS256"


app = FastAPI()


# CORS CONFIGURATION
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://taskflow-9oku.netlify.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


password_hash = PasswordHash.recommended()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/login")


# CREATE TASK
@app.post("/create_task", response_model=TaskResponse)
def addnewperson(body: app_Tasks, db: Session = Depends(get_db)):

    new_tasks = Task(
        title=body.title,
        description=body.description,
        is_completed=body.is_completed,
        priority=body.priority,
        due_date=body.due_date,
        category=body.category
    )

    try:
        db.add(new_tasks)
        db.commit()
        db.refresh(new_tasks)
        return new_tasks

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database error occurred while creating the task"
        )


# UPDATE TASK
@app.put("/tasks/{task_id}", response_model=TaskResponse)
def update_task(
    task_id: int,
    body: app_Tasks,
    db: Session = Depends(get_db)
):

    person_to_update = db.query(Task).filter(
        Task.id == task_id
    ).first()

    if person_to_update is None:
        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    person_to_update.title = body.title
    person_to_update.description = body.description
    person_to_update.is_completed = body.is_completed
    person_to_update.priority = body.priority
    person_to_update.due_date = body.due_date
    person_to_update.category = body.category

    try:
        db.commit()
        db.refresh(person_to_update)
        return person_to_update

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database error occurred while updating the task"
        )


# DELETE TASK
@app.delete("/delete_task/{task_id}")
def delete_task(task_id: int, db: Session = Depends(get_db)):

    task_to_delete = db.query(Task).filter(
        Task.id == task_id
    ).first()

    if task_to_delete is None:
        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    try:
        db.delete(task_to_delete)
        db.commit()

        return {"message": "Your task was deleted successfully"}

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database error occurred while deleting the task"
        )


# PENDING TASKS
@app.get("/pendingtasks")
def pending(db: Session = Depends(get_db)):

    try:
        pending_task = db.query(Task).filter(
            Task.is_completed == False
        ).all()

        return {
            "total_pending_tasks": len(pending_task),
            "data": pending_task
        }

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database error occurred while fetching pending tasks"
        )


# COMPLETED TASKS
@app.get("/completedtasks")
def complete(db: Session = Depends(get_db)):

    try:
        complete_task = db.query(Task).filter(
            Task.is_completed == True
        ).all()

        return {
            "total_completed_tasks": len(complete_task),
            "data": complete_task
        }

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database error occurred while fetching completed tasks"
        )


# ALL TASKS WITH SEARCH AND PAGINATION
@app.get("/tasks/count", response_model=TaskCountResponse)
def search_task(
    search: str = "",
    order: str = "desc",
    is_completed: bool | None = None,
    priority: str | None = None,
    due_date: datetime | None = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(5, ge=1, le=100),
    db: Session = Depends(get_db)
):

    try:
        query = db.query(Task).filter(
            Task.title.ilike(f"%{search}%")
        )

        if is_completed is not None:
            query = query.filter(
                Task.is_completed == is_completed
            )

        if priority is not None:
            query = query.filter(
                Task.priority == priority
            )

        priority_rank = case(
            (Task.priority == "high", 1),
            (Task.priority == "medium", 2),
            (Task.priority == "low", 3),
        )

        total = query.count()

        if order == "asc":
            sort_order = Task.id.asc()

        elif order == "desc":
            sort_order = Task.id.desc()

        else:
            raise HTTPException(
                status_code=400,
                detail="Invalid order. Use asc or desc"
            )

        tasks = (
            query
            .order_by(priority_rank.asc())
            .order_by(sort_order)
            .offset(skip)
            .limit(limit)
            .all()
        )

        return {
            "total": total,
            "tasks": tasks
        }

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database error occurred while fetching tasks"
        )


# OVERDUE TASKS
@app.get("/tasks/overdue", response_model=list[TaskResponse])
def task_overdue(db: Session = Depends(get_db)):

    try:
        overdue_tasks = db.query(Task).filter(
            Task.is_completed == False,
            Task.due_date < datetime.now(),
            Task.due_date.isnot(None)
        ).all()

        return overdue_tasks

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database error occurred while fetching overdue tasks"
        )


# UPCOMING TASKS
@app.get("/tasks/upcoming", response_model=list[TaskResponse])
def upcoming_tasks(db: Session = Depends(get_db)):

    try:
        current_date = datetime.now()
        next_7_days = current_date + timedelta(days=7)

        tasks_upcoming = db.query(Task).filter(
            Task.due_date >= current_date,
            Task.due_date <= next_7_days,
            Task.is_completed == False
        ).all()

        return tasks_upcoming

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database error occurred while fetching upcoming tasks"
        )


# CATEGORY TASKS
@app.get("/tasks/category", response_model=list[TaskResponse])
def task_category(category: str, db: Session = Depends(get_db)):

    try:
        find_category = db.query(Task).filter(
            Task.category == category
        ).all()

        return find_category

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database error occurred while fetching category tasks"
        )


# TASK STATISTICS
@app.get("/tasks/stats")
def sorting_tasks(db: Session = Depends(get_db)):

    try:
        total_tasks = db.query(Task).count()

        completed_tasks = db.query(Task).filter(
            Task.is_completed == True
        ).count()

        pending_tasks = db.query(Task).filter(
            Task.is_completed == False
        ).count()

        overdue_tasks = db.query(Task).filter(
            Task.due_date.isnot(None),
            Task.due_date < datetime.now(),
            Task.is_completed == False
        ).count()

        return {
            "total_tasks": total_tasks,
            "completed_tasks": completed_tasks,
            "pending_tasks": pending_tasks,
            "overdue_tasks": overdue_tasks
        }

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database error occurred while fetching task statistics"
        )


# FIND SINGLE TASK
@app.get("/tasks/{task_id}", response_model=TaskResponse)
def finding_task(task_id: int, db: Session = Depends(get_db)):

    try:
        find_task = db.query(Task).filter(
            Task.id == task_id
        ).first()

        if find_task is None:
            raise HTTPException(
                status_code=404,
                detail="Task not found"
            )

        return find_task

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database error occurred while fetching the task"
        )


# PARTIAL UPDATE
@app.patch("/tasks/{task_id}", response_model=TaskResponse)
def update_field(
    task_id: int,
    body: UpdateTask,
    db: Session = Depends(get_db)
):

    try:
        update_to_field = db.query(Task).filter(
            Task.id == task_id
        ).first()

        if update_to_field is None:
            raise HTTPException(
                status_code=404,
                detail="Task not found"
            )

        update_data = body.model_dump(exclude_unset=True)

        for key, value in update_data.items():
            setattr(update_to_field, key, value)

        db.commit()
        db.refresh(update_to_field)

        return update_to_field

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Database error occurred while updating the task"
        )


# USER REGISTRATION
@app.post("/register")
def user_registration(
    user_data: UserRegister,
    db: Session = Depends(get_db)
):

    existing_username = db.query(User).filter(
        User.username == user_data.username
    ).first()

    if existing_username:
        raise HTTPException(
            status_code=400,
            detail="Username already exists"
        )

    existing_email = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if existing_email:
        raise HTTPException(
            status_code=400,
            detail="Email already exists"
        )

    new_user = User(
        username=user_data.username,
        email=user_data.email,
        hashed_password=password_hash.hash(user_data.password)
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "message": "User registered successfully",
        "id": new_user.id,
        "username": new_user.username,
        "email": new_user.email
    }


# GET CURRENT USER
def get_current_user(token: str = Depends(oauth2_scheme)):

    try:
        current_user = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        if current_user is None:
            raise HTTPException(
                status_code=401,
                detail="Invalid token"
            )

        return current_user

    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Invalid token"
        )


# USER LOGIN
@app.post("/login")
def user_login(
    user_data: UserLogin,
    db: Session = Depends(get_db)
):

    find_user = db.query(User).filter(
        User.username == user_data.username
    ).first()

    if find_user is None:
        raise HTTPException(
            status_code=400,
            detail="Username does not exist"
        )

    if not password_hash.verify(
        user_data.password,
        find_user.hashed_password
    ):
        raise HTTPException(
            status_code=400,
            detail="Password incorrect"
        )

    expire = datetime.now() + timedelta(minutes=30)

    access_token = jwt.encode(
        {
            "sub": str(find_user.id),
            "exp": expire
        },
        SECRET_KEY,
        algorithm=ALGORITHM
    )

    return {
        "message": "Login successful",
        "username": find_user.username,
        "access_token": access_token,
        "token_type": "bearer"
    }
