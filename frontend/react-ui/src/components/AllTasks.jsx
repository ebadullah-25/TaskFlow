import { useState, useEffect } from 'react';

const API_URL = "https://ebadullah25.pythonanywhere.com";

function AllTasks({ defaultFilter = 'All Tasks' }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState(defaultFilter);

  const [showModal, setShowModal] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    title: '',
    description: '',
    category: 'Learning',
    priority: 'medium',
    due_date: ''
  };

  const [formData, setFormData] = useState(emptyForm);

  // Jab sidebar se /tasks, /pending ya /completed click ho to filter update kare
  useEffect(() => {
    setFilter(defaultFilter);
  }, [defaultFilter]);

  // FETCH ALL TASKS
  async function fetchTasks() {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(
        `${API_URL}/tasks/count?skip=0&limit=100`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch tasks");
      }

      const data = await response.json();

      setTasks(data.tasks.map(task => ({
        ...task,
        status: task.is_completed ? "Completed" : "Pending"
      })));

    } catch (err) {
      console.error(err);
      setError("Unable to load tasks.");

    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTasks();
  }, []);

  // HANDLE FORM INPUTS
  function handleChange(e) {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  }

  // OPEN ADD MODAL
  function openAddModal() {
    setEditingTaskId(null);
    setFormData(emptyForm);
    setShowModal(true);
  }

  // OPEN EDIT MODAL
  function handleEdit(task) {
    setEditingTaskId(task.id);

    setFormData({
      title: task.title || '',
      description: task.description || '',
      category: task.category || 'Learning',
      priority: task.priority || 'medium',
      due_date: task.due_date
        ? new Date(task.due_date).toISOString().slice(0, 16)
        : ''
    });

    setShowModal(true);
  }

  // ADD OR UPDATE TASK
  async function handleSubmit(e) {
    e.preventDefault();

    if (!formData.title.trim()) {
      return;
    }

    const taskData = {
      title: formData.title.trim(),
      description: formData.description,
      category: formData.category,
      priority: formData.priority,
      due_date: formData.due_date
        ? new Date(formData.due_date).toISOString()
        : null,
      is_completed: editingTaskId
        ? tasks.find(task => task.id === editingTaskId).is_completed
        : false
    };

    try {
      setSaving(true);

      const url = editingTaskId
        ? `${API_URL}/tasks/${editingTaskId}`
        : `${API_URL}/create_task`;

      const method = editingTaskId ? "PUT" : "POST";

      const response = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(taskData)
      });

      if (!response.ok) {
        const result = await response.json();

        throw new Error(
          result.detail || "Unable to save task"
        );
      }

      setShowModal(false);
      setFormData(emptyForm);
      setEditingTaskId(null);

      await fetchTasks();

    } catch (err) {
      console.error(err);
      alert(err.message);

    } finally {
      setSaving(false);
    }
  }

  // DELETE TASK
  async function handleDelete(taskId) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `${API_URL}/delete_task/${taskId}`,
        {
          method: "DELETE"
        }
      );

      if (!response.ok) {
        const result = await response.json();

        throw new Error(
          result.detail || "Unable to delete task"
        );
      }

      await fetchTasks();

    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  }

  // SEARCH AND FILTER
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === 'All Tasks' || task.status === filter;

    return matchesSearch && matchesFilter;
  });

  // Page Title auto update
  const pageTitle =
    filter === 'Pending'
      ? 'Pending Tasks'
      : filter === 'Completed'
        ? 'Completed Tasks'
        : 'All Tasks';

  return (
    <main className="main-content">

      {/* PAGE HEADER */}
      <div className="page-header">
        <div>
          <h1>{pageTitle}</h1>
          <p>Manage and organize your tasks.</p>
        </div>

        <button
          className="add-task-btn"
          onClick={openAddModal}
        >
          + Add New Task
        </button>
      </div>

      {/* TASKS CONTAINER */}
      <div className="tasks-container">

        <div className="tasks-toolbar">
          <input
            type="text"
            placeholder="Search tasks..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
          >
            <option>All Tasks</option>
            <option>Pending</option>
            <option>Completed</option>
          </select>
        </div>

        <p className="task-count">
          Showing {filteredTasks.length} of {tasks.length} tasks
        </p>

        {/* TASK LIST */}
        <div className="tasks-list">

          {loading && <p>Loading tasks...</p>}

          {error && <p>{error}</p>}

          {!loading && !error && filteredTasks.map(task => (
            <div className="task-item" key={task.id}>

              <div className="task-info">
                <h3>{task.title}</h3>

                <p>
                  Category: {task.category || 'Uncategorized'}
                </p>

                <p>
                  Priority: {task.priority || 'Not set'}
                </p>

                <p>
                  Due Date: {task.due_date
                    ? new Date(task.due_date).toLocaleDateString()
                    : 'No deadline'}
                </p>
              </div>

              <span
                className={`task-status ${task.status.toLowerCase()}`}
              >
                {task.status}
              </span>

              <div className="task-actions">
                <button
                  onClick={() => handleEdit(task)}
                >
                  Edit
                </button>

                <button
                  onClick={() => handleDelete(task.id)}
                >
                  Delete
                </button>
              </div>

            </div>
          ))}

          {!loading && !error && filteredTasks.length === 0 && (
            <p>No tasks found.</p>
          )}

        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div className="modal-overlay">

          <div className="task-modal">
            <h2>
              {editingTaskId ? 'Edit Task' : 'Add New Task'}
            </h2>

            <p>
              {editingTaskId
                ? 'Update your task details.'
                : 'Create a new task for your productivity.'}
            </p>

            <form onSubmit={handleSubmit}>

              <label>Task Title</label>

              <input
                type="text"
                name="title"
                placeholder="Enter task title..."
                value={formData.title}
                onChange={handleChange}
                required
              />

              <label>Description</label>

              <textarea
                name="description"
                placeholder="Enter task description..."
                value={formData.description}
                onChange={handleChange}
              />

              <label>Category</label>

              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
              >
                <option value="Programming">Programming</option>
                <option value="Learning">Learning</option>
                <option value="Sports">Sports</option>
                <option value="Personal">Personal</option>
                <option value="Work">Work</option>
                <option value="Others">Others</option>
              </select>

              <label>Priority</label>

              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>

              <label>Due Date</label>

              <input
                type="datetime-local"
                name="due_date"
                value={formData.due_date}
                onChange={handleChange}
              />

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingTaskId(null);
                  }}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button type="submit" disabled={saving}>
                  {saving
                    ? 'Saving...'
                    : editingTaskId
                      ? 'Save Changes'
                      : 'Add Task'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </main>
  );
}

export default AllTasks;