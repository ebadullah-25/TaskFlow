import { useState } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';

import Sidebar from './components/Sidebar.jsx';
import Dashboard from './components/Dashboard.jsx';
import AllTasks from './components/AllTasks.jsx';

import './App.css';

function AppLayout() {
  const navigate = useNavigate();
  const [addTaskRequest, setAddTaskRequest] = useState(0);

  function handleAddTask() {
    navigate('/tasks');
    setAddTaskRequest(prev => prev + 1);
  }

  return (
    <div className="app-layout">
      <Sidebar onAddTask={handleAddTask} />

      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route
          path="/tasks"
          element={<AllTasks defaultFilter="All Tasks" addTaskRequest={addTaskRequest} />}
        />
        <Route
          path="/pending"
          element={<AllTasks defaultFilter="Pending" addTaskRequest={addTaskRequest} />}
        />
        <Route
          path="/completed"
          element={<AllTasks defaultFilter="Completed" addTaskRequest={addTaskRequest} />}
        />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;