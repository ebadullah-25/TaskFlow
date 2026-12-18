from sqlalchemy import Column, Integer, String, Boolean
from database import Base, engine
from sqlalchemy import DateTime



class Task(Base):   
    __tablename__ = "tasks"
    id = Column(Integer, primary_key=True,index=True)
    title = Column(String(100), nullable=False)
    description = Column(String(500), nullable=True)
    is_completed = Column(Boolean,default=False)
    priority = Column(String(100),default= "medium")
    due_date = Column(DateTime, nullable=True)
    category = Column(String(100), nullable= True )



class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(100), nullable=False, unique=True)
    email = Column(String(100), nullable=False, unique=True)
    hashed_password = Column(String(255), nullable=False)

Base.metadata.create_all(engine)