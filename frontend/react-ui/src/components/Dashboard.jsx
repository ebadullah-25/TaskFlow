import { useState, useEffect } from 'react';

const API_URL = "https://ebadullah25.pythonanywhere.com";

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const response = await fetch(`${API_URL}/tasks/count?skip=0&limit=100`);
        if (response.ok) {
          const data = await response.json();
          setTasks(data.tasks || []);
        }
      } catch (err) {
        console.error("Dashboard load error:", err);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  // Live counts calculate karein
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(task => task.is_completed).length;
  const pendingTasks = totalTasks - completedTasks;

  // Aakhri 3 tasks dikhane ke liye
  const recentTasks = tasks.slice(0, 3);

  return (
    <main className="main-content">
      <h1>Dashboard</h1>
      <p>Welcome back! Here's your productivity overview.</p>

      <div className="stats-container">
        <div className="stat-card">
          <div className="stat-card-header">
            <h3>Total Tasks</h3>
            <span>📋</span>
          </div>
          <h2>{loading ? '...' : totalTasks}</h2>
          <span>All your tasks</span>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <h3>Pending Tasks</h3>
            <span>⏳</span>
          </div>
          <h2>{loading ? '...' : pendingTasks}</h2>
          <span>Tasks remaining</span>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <h3>Completed Tasks</h3>
            <span>✅</span>
          </div>
          <h2>{loading ? '...' : completedTasks}</h2>
          <span>Tasks finished</span>
        </div>
      </div>

      {/* Recent Tasks Section */}
      <div className="recent-tasks">
        <h2>Recent Tasks</h2>

        {loading && <p>Loading recent tasks...</p>}

        {!loading && recentTasks.length === 0 && (
          <p>No tasks yet. Add one from All Tasks!</p>
        )}

        {!loading && recentTasks.map(task => (
          <div className="task-item" key={task.id}>
            <div>
              <h3>{task.title}</h3>
              <p>
                {task.due_date
                  ? new Date(task.due_date).toLocaleDateString()
                  : 'No deadline'}{' '}
                · {task.category || 'General'}
              </p>
            </div>

            <span className={task.is_completed ? 'completed' : 'pending'}>
              {task.is_completed ? 'Completed' : 'Pending'}
            </span>
          </div>
        ))}
      </div>
    </main>
  );
}

export default Dashboard;