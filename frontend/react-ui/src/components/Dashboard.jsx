function Dashboard() {
  return (
    <main className="main-content">

      <h1>Dashboard</h1>

      <p>Welcome back! Here's your productivity overview.</p>

      <div className="stats-container">

        {/* Total Tasks Card */}
        <div className="stat-card">
          <div className="stat-card-header">
            <h3>Total Tasks</h3>
            <span>📋</span>
          </div>

          <h2>21</h2>
          <span>All your tasks</span>
        </div>

        {/* Pending Tasks Card */}
        <div className="stat-card">
          <div className="stat-card-header">
            <h3>Pending Tasks</h3>
            <span>⏳</span>
          </div>

          <h2>8</h2>
          <span>Tasks remaining</span>
        </div>

        {/* Completed Tasks Card */}
        <div className="stat-card">
          <div className="stat-card-header">
            <h3>Completed Tasks</h3>
            <span>✅</span>
          </div>

          <h2>13</h2>
          <span>Tasks finished</span>
        </div>

      </div>

      {/* Recent Tasks Section */}
      <div className="recent-tasks">

        <h2>Recent Tasks</h2>

        <div className="task-item">
          <div>
            <h3>Learn React</h3>
            <p>Today · Personal</p>
          </div>

          <span className="pending">Pending</span>
        </div>

        <div className="task-item">
          <div>
            <h3>Build FastAPI Backend</h3>
            <p>Today · Development</p>
          </div>

          <span className="completed">Completed</span>
        </div>

        <div className="task-item">
          <div>
            <h3>Practice JavaScript</h3>
            <p>Yesterday · Learning</p>
          </div>

          <span className="pending">Pending</span>
        </div>

      </div>

    </main>
  )
}

export default Dashboard
