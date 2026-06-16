import { useEffect, useState } from "react";
import { createRoot } from 'react-dom/client';
export default function NewApp(){
 const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [search, setSearch] = useState(""); // search input
const [username, setUsername] = useState(""); 
const [password, setPassword] = useState(""); 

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
  
function handleChange(e) {
    setUsername(e.target.value);
    
  }
  function handleChange1(e) {
    
    setPassword(e.target.value);
  }
var a=false;
  function handleSubmit(e) {
    e.preventDefault();
    console.log(tasks);
    console.log(username);
    console.log(password);
  for(var x in tasks){

    if(username == tasks[x].title && password == tasks[x].id){
      console.log("matched");
     a=true;
     alert("matched");
    }
}
if(a==false){
alert("not matched");
}

  }


  // Filter tasks based on search input
  const filteredTasks = tasks.filter(task =>
    task.title.toLowerCase().includes(search.toLowerCase())
  );


    return (

    <form class="login" onSubmit={handleSubmit} >
  <h2>Welcome, User!</h2>
  <p>Please log in</p>
  <input type="text" placeholder="User Name" value={username} onChange={handleChange} />
 <input type="text" placeholder="Password" value={password} onChange={handleChange1} />
 <input type="submit" />
  <div class="links">
  </div>
</form>


    );
}