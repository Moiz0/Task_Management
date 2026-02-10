"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { io, Socket } from "socket.io-client";
import { auth } from "@/lib/auth";
import { api } from "@/lib/api";
import KanbanBoard from "@/components/KanbanBoard";
import { Project, Task, User } from "@/typescript/index";

export default function ProjectPage() {
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const params = useParams();

  useEffect(() => {
    if (!auth.isAuthenticated()) {
      router.push("/login");
      return;
    }

    const userData = auth.getUser();
    if (!userData) {
      router.push("/login");
      return;
    }

    setUser(userData);

    const newSocket = io(process.env.NEXT_PUBLIC_SOCKET_URL!);
    setSocket(newSocket);

    newSocket.emit("join-company", userData.company);

    newSocket.on("task-created", (task: Task) => {
      if (task.project === params.id) {
        setTasks((prev) => [...prev, task]);
      }
    });

    newSocket.on("task-updated", (updatedTask: Task) => {
      if (updatedTask.project === params.id) {
        setTasks((prev) =>
          prev.map((t) => (t._id === updatedTask._id ? updatedTask : t)),
        );
      }
    });

    fetchProject();
    fetchTasks();
    fetchUsers();

    return () => {
      newSocket.close();
    };
  }, [params.id]);

  const fetchProject = async () => {
    try {
      const data = await api.get(`/api/projects/${params.id}`);
      setProject(data);
    } catch (error) {
      console.error("Failed to fetch project:", error);
      router.push("/dashboard");
    }
  };

  const fetchTasks = async () => {
    try {
      const data = await api.get(`/api/tasks/project/${params.id}`);
      setTasks(data);
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const data = await api.get("/api/users/company");
      setUsers(data);
    } catch (error) {
      console.error("Failed to fetch users:", error);
    }
  };

  if (loading || !project) {
    return (
      <div className="auth-container">
        <div className="auth-box">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <nav className="navbar">
        <div>
          <button onClick={() => router.push("/dashboard")}>Back</button>
          <span style={{ fontSize: "20px", fontWeight: "bold" }}>
            {project.name}
          </span>
        </div>
        <button
          onClick={() => {
            auth.logout();
            router.push("/login");
          }}
        >
          Logout
        </button>
      </nav>

      <div className="main-content">
        <KanbanBoard
          tasks={tasks}
          users={users}
          projectId={params.id as string}
          currentUser={user}
          onTasksChange={setTasks}
        />
      </div>
    </div>
  );
}
