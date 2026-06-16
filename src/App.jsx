import { useEffect, useState } from "react";
import { createRoot } from 'react-dom/client'
export default function App() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [search, setSearch] = useState(""); // search input
  const API_URL = "https://localhost:7231/api/TaskItems"; // your .NET API

  // Fetch tasks from API
  const fetchTasks = () => {
    fetch(API_URL)
      .then(res => res.json())
      .then(data => setTasks(data))
      .catch(err => console.error("API fetch error:", err));
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Add new task
  const addTask = () => {
    if (!newTask) return;

    fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newTask })
    })
      .then(res => res.json())
      .then(() => {
        setNewTask(""); 
        fetchTasks(); 
      })
      .catch(err => console.error("API POST error:", err));
  };

  // Delete a task
  const deleteTask = (id) => {
    fetch(`${API_URL}/${id}`, { method: "DELETE" })
      .then(() => fetchTasks())
      .catch(err => console.error("API DELETE error:", err));
  };

  // Filter tasks based on search input
  const filteredTasks = tasks.filter(task =>
    task.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ padding: "20px", maxWidth: "500px", margin: "0 auto" }}>
      <h2>Tasks from API</h2>

      {/* Search input */}
      <input
        type="text"
        placeholder="Search tasks..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        style={{ padding: "5px", width: "100%", marginBottom: "10px" }}
      />

      {/* Task list */}
      <ul>
        {filteredTasks.map(task => (
          <li key={task.id} style={{ marginBottom: "5px" }}>
            {task.title}
            <button
              onClick={() => deleteTask(task.id)}
              style={{ marginLeft: "10px", color: "red" }}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>

      {/* Add task */}
      <div style={{ display: "flex", marginTop: "20px" }}>
        <input
          type="text"
          placeholder="New task..."
          value={newTask}
          onChange={e => setNewTask(e.target.value)}
          style={{ flex: 1, padding: "5px" }}
        />
        <button onClick={addTask} style={{ marginLeft: "10px" }}>
          Add Task
        </button>
      </div>
    </div>
    

  );


}