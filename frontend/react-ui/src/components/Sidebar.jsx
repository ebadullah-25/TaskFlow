
import { NavLink } from 'react-router-dom'

function Sidebar({ onAddTask }) {
  return (
    <aside className="sidebar">

      {/* Brand / Logo */}
      <div className="brand">
        <span className="brand-icon">T</span>
        <h2>TaskFlow</h2>
      </div>

      {/* Menu Heading */}
      <p className="menu-label">MENU</p>

      {/* Navigation Links */}
      <nav className="sidebar-nav">

        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `nav-link ${isActive ? 'active' : ''}`
          }
        >
          <span className="nav-icon">▦</span>
          Dashboard
        </NavLink>

        <NavLink
          to="/tasks"
          className={({ isActive }) =>
            `nav-link ${isActive ? 'active' : ''}`
          }
        >
          <span className="nav-icon">☷</span>
          All Tasks
        </NavLink>

        <NavLink
          to="/pending"
          className={({ isActive }) =>
            `nav-link ${isActive ? 'active' : ''}`
          }
        >
          <span className="nav-icon">◷</span>
          Pending
        </NavLink>

        <NavLink
          to="/completed"
          className={({ isActive }) =>
            `nav-link ${isActive ? 'active' : ''}`
          }
        >
          <span className="nav-icon">✓</span>
          Completed
        </NavLink>

      </nav>

      {/* Bottom Section */}
      <div className="sidebar-bottom">

        <button
          className="add-task-btn"
          onClick={onAddTask}
          type="button"
        >
          + Add New Task
        </button>

        <p>TaskFlow v1.0</p>

      </div>

    </aside>
  )
}

export default Sidebar
