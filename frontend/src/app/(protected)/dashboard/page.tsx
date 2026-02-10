"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/auth";
import { api } from "@/lib/api";
import { Project, User } from "@/typescript/index";

export default function Dashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (!auth.isAuthenticated()) {
      router.push("/login");
      return;
    }

    const userData = auth.getUser();
    setUser(userData);
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const data = await api.get("/api/projects");
      setProjects(data);
    } catch (error) {
      console.error("Failed to fetch projects:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (e: any) => {
    e.preventDefault();

    try {
      await api.post("/api/projects", { name: projectName });
      setProjectName("");
      setShowModal(false);
      fetchProjects();
    } catch (error) {
      console.error("Failed to create project:", error);
    }
  };

  const handleLogout = () => {
    auth.logout();
    router.push("/login");
  };

  if (loading) {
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
        <h1>Task Management System</h1>
        <div>
          <span style={{ marginRight: "16px" }}>
            {" "}
            <strong>{user?.name}</strong>
          </span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div className="main-content">
        <div className="projects-header">
          <h2>Projects</h2>
          <button className="btn-small" onClick={() => setShowModal(true)}>
            New Project
          </button>
        </div>

        <div className="projects-grid">
          {projects.map((project) => (
            <div
              key={project._id}
              className="project-card"
              onClick={() => router.push(`/project/${project._id}`)}
            >
              <h3>{project.name}</h3>
              <p>Created by {project.createdBy.name}</p>
            </div>
          ))}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Create New Project</h2>
            <form onSubmit={handleCreateProject}>
              <div className="form-group">
                <label>Project Name</label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  required
                />
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn btn-primary">
                  Create
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
