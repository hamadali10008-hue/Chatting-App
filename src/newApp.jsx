import { useEffect, useState } from "react";
import * as signalR from "@microsoft/signalr"; // 1. Import SignalR
import './new.css';

export default function NewApp() {
  const [tasks, setTasks] = useState([]);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null); // Track logged-in user ID
  
  // SignalR State
  const [connection, setConnection] = useState(null);

  // Modals Toggle State
  const [showModal, setShowModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [chatUser, setChatUser] = useState(null); 

  // Edit/Add States
  const [editId, setEditId] = useState(null);
  const [editUsername, setEditUsername] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [usernamee, setUsernamee] = useState("");
  const [passwordd, setPasswordd] = useState("");

  // Chat Logic State
  const [chatMessage, setChatMessage] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const [unreadCounts, setUnreadCounts] = useState({}); // Example: { "2": 5 } means User ID 2 sent 5 messages
  const [badgeOpen, setbadgeOpen] = useState(null);
 
  const API_URL = "https://localhost:7089/api/Users";
  const AUTH_URL = "https://localhost:7089/api/Auth/login";
  var savedId;
  // 2. SIGNALR CONNECTION LOGIC
  useEffect(() => {
    
    if (isLoggedIn && currentUserId) {
      const newConnection = new signalR.HubConnectionBuilder()
        .withUrl(`https://localhost:7089/chatHub?userId=${currentUserId}`) // Send ID to Hub
        .withAutomaticReconnect([0, 2000, 5000, 10000])
        .build();
      
       


      setConnection(newConnection);

      newConnection.onreconnecting(error => {
    console.warn("Lost connection. Reconnecting...");
});

newConnection.onreconnected(connectionId => {
    console.log("Connection restored!");
});
    }
  }, [isLoggedIn, currentUserId]);

  useEffect(() => {
    
    if (connection) {
      connection.start()
        .then(() => {
          console.log("Connected to SignalR!");
          // Listen for messages from .NET
          connection.on("ReceiveMessage", (senderId, message) => {
          
            // 1. If the chat window is NOT open with this sender, increase their count
    // We use a functional update (prev => ...) to ensure we don't miss any clicks
    const isChatOpenWithThisPerson = chatUser && chatUser.id === senderId;
  
    if (!isChatOpenWithThisPerson) {
  setUnreadCounts(prev => {
            const currentCount = prev[senderId] || 0;
            return { ...prev, [senderId]: currentCount + 1 };
        });

  }
            setChatHistory(prev => [...prev, { senderId, text: message }]);
          });
        })
        .catch(e => console.log("Connection failed: ", e));
    }
  }, [connection]);


  const fetchTasks = async () => {
    const token = localStorage.getItem('my_token');
    if (!token) return;

    try {
      const res = await fetch(API_URL, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTasks(data);
        setIsLoggedIn(true);
        
        // Find current user's ID from the list (Simple way for this demo)
        const me = data.find(u => u.username.toLowerCase() === username.toLowerCase());
        if(me)
          {console.log("Setting currentUserId to:", me.id);
           localStorage.setItem('userId', me.id);
            setCurrentUserId(me.id);
          } 

      } else {
        handleLogout();
      }
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };


  const fetchChatHistory = async (targetUserId) => {
    try {
        const res = await fetch(`https://localhost:7089/api/Chat/history/${currentUserId}/${targetUserId}`);
        if (res.ok) {
            const data = await res.json();
            setChatHistory(data); // Fill the chat with old messages
         

        }
    } catch (err) {
        console.error("Error fetching history:", err);
    }
};

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(AUTH_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('my_token', data.token);
        
        alert("Login Successful!");
        Notification.requestPermission();
        fetchTasks();
      } else {
        alert("Invalid Username or Password");
      }
    } catch (err) {
      console.error("Login error:", err);
    }
  };

  const handleLogout = () => {
    if (connection) connection.stop();
    localStorage.removeItem('my_token');
    localStorage.removeItem('userId');
    setTasks([]);
    setIsLoggedIn(false);
    setCurrentUserId(null);
  };

  // 3. UPDATED CHAT SEND HANDLER
  const sendChat = async () => {
    if (connection && chatMessage.trim() && chatUser) {
      try {
        // This calls "SendMessage(int senderId, int receiverId, string content)" in .NET
        await connection.invoke("SendMessage", currentUserId, chatUser.id, chatMessage);
        setChatMessage("");
      } catch (e) {
        console.error("Send failed: ", e);
      }
    }
  };

  // Rest of your functions (deleteTask, addTask, updateTask) remain the same...
  const deleteTask = async (id) => {
    if (!window.confirm("Are you sure you want to delete?")) return;
    const token = localStorage.getItem("my_token");
    await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` }
    });
    fetchTasks();
  };

  const addTask = async () => {
    const token = localStorage.getItem("my_token");
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ username: usernamee, password: passwordd })
    });
    if (res.ok) { fetchTasks(); setShowAddModal(false); setUsernamee(""); setPasswordd(""); }
  };

  const updateTask = async (id) => {
    const token = localStorage.getItem("my_token");
    const res = await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ id, username: editUsername, password: editPassword })
    });
    if (res.ok) { fetchTasks(); setShowModal(false); }
  };

  useEffect(() => {
    if (localStorage.getItem('my_token')) { fetchTasks(); }
    const savedId = localStorage.getItem('userId');
    if (savedId) {
        setCurrentUserId(parseInt(savedId));
        console.log(currentUserId);
    }
  }, []);

  return (
    <div className="container mt-5">
      {!isLoggedIn ? (
        <div className="row justify-content-center">
          <div className="col-md-4">
            <div className="card p-4 shadow">
              <h3 className="text-center mb-3">Login</h3>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <input type="text" className="form-control" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
                </div>
                <div className="mb-3">
                  <input type="password" className="form-control" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>
                <button type="submit" className="btn btn-primary w-100">Login</button>
              </form>
            </div>
          </div>
        </div>
      ) : (
        <div className="card p-4 shadow">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h3>User Management</h3>
            <button className="btn btn-danger" onClick={handleLogout}>Logout</button>
          </div>
          <button className="btn btn-success mb-3" style={{width: 'fit-content'}} onClick={() => setShowAddModal(true)}>+ Add User</button>
          <table className="table table-bordered table-striped">
            <thead className="table-dark">
              <tr>
                <th>ID</th>
                <th>Username</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks .filter(task => task.id !== currentUserId)
              .map((task) => (
                <tr key={task.id}>
                  <td>{task.id}</td>
                  <td 
                    style={{ cursor: 'pointer', color: '#0d6efd', textDecoration: 'underline' }} 
                    onClick={() => { 
                      setChatUser(task);
                      setChatHistory([]);
                      fetchChatHistory(task.id);
                      setUnreadCounts(prev => ({ ...prev, [task.id]: 0 }));
                      

                    }}
                  >
                    <b>{task.username}</b>
                    {/* Show the badge ONLY if count is greater than 0 */}
                    {unreadCounts[task.id] > 0 && (
                      <span className="badge bg-danger ms-2">
                        {unreadCounts[task.id]}+ messages</span>
  )}
                  </td>
                  <td>
                    <button className="btn btn-primary btn-sm me-2" onClick={() => {
                      setEditId(task.id); setEditUsername(task.username); setEditPassword(task.password); setShowModal(true);
                    }}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => deleteTask(task.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* --- EDIT MODAL --- */}
      {showModal && (
        <div className="modal show fade d-block" tabIndex="-1">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit User</h5>
                <button className="btn-close" onClick={() => setShowModal(false)} />
              </div>
              <div className="modal-body">
                <input className="form-control mb-2" value={editUsername} onChange={(e) => setEditUsername(e.target.value)} placeholder="Username" />
                <input className="form-control" value={editPassword} onChange={(e) => setEditPassword(e.target.value)} placeholder="Password" />
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button className="btn btn-success" onClick={() => updateTask(editId)}>Save Changes</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- ADD MODAL --- */}
      {showAddModal && (
        <div className="modal show fade d-block" tabIndex="-1">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Add New User</h5>
                <button className="btn-close" onClick={() => setShowAddModal(false)} />
              </div>
              <div className="modal-body">
                <input className="form-control mb-2" placeholder="Username" value={usernamee} onChange={(e) => setUsernamee(e.target.value)} />
                <input type="password" className="form-control" placeholder="Password" value={passwordd} onChange={(e) => setPasswordd(e.target.value)} />
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button className="btn btn-success" onClick={addTask}>Save User</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- CHAT MODAL --- */}
      {chatUser && (
        <div className="modal show fade d-block" tabIndex="-1" style={{ zIndex: 1060 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content shadow-lg border-0">
              <div className="modal-header bg-primary text-white">
                <h5 className="modal-title">Chat with {chatUser.username}</h5>
                <button className="btn-close btn-close-white" onClick={() => setChatUser(null)} />
              </div>
              <div className="modal-body bg-light" style={{ height: '350px', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
                {chatHistory.map((msg, index) => (
                  <div key={index} className={`mb-2 ${msg.senderId === currentUserId ? 'text-end' : 'text-start'}`}>
                    <span className={`badge p-2 shadow-sm ${msg.senderId === currentUserId ? 'bg-primary' : 'bg-secondary'}`} style={{ fontSize: '0.9rem' }}>
                      {msg.text}
                    </span>
                  </div>
                ))}
              </div>
              <div className="modal-footer bg-white">
                <div className="input-group">
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="Write a message..." 
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendChat()}
                  />
                  <button className="btn btn-primary" onClick={sendChat}>Send</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {(showModal || showAddModal || chatUser) && <div className="modal-backdrop fade show"></div>}
    </div>
  );
}