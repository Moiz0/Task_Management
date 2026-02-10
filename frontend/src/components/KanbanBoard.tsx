"use client";

import { useState, DragEvent } from "react";
import { api } from "@/lib/api";
import TaskCard from "./TaskCard";
import { Task, User, TaskFormData } from "@/typescript/index";

interface KanbanBoardProps {
  tasks: Task[];
  users: User[];
  projectId: string;
  currentUser: User | null;
  onTasksChange: (tasks: Task[]) => void;
}

export default function KanbanBoard({
  tasks,
  users,
  projectId,
  currentUser,
}: KanbanBoardProps) {
  const [showModal, setShowModal] = useState(false);
  const [taskForm, setTaskForm] = useState<TaskFormData>({
    title: "",
    description: "",
    assignees: [],
  });

  const columns = {
    todo: tasks.filter((t) => t.status === "todo"),
    inprogress: tasks.filter((t) => t.status === "inprogress"),
    done: tasks.filter((t) => t.status === "done"),
  };

  const handleCreateTask = async (e: any) => {
    e.preventDefault();

    try {
      await api.post("/api/tasks", {
        ...taskForm,
        projectId,
      });

      setTaskForm({ title: "", description: "", assignees: [] });
      setShowModal(false);
    } catch (error) {
      console.error("Failed to create task:", error);
    }
  };

  const handleDragStart = (e: DragEvent<HTMLDivElement>, taskId: string) => {
    e.dataTransfer.setData("taskId", taskId);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDrop = async (
    e: DragEvent<HTMLDivElement>,
    newStatus: string,
  ) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("taskId");

    try {
      await api.patch(`/api/tasks/${taskId}/status`, { status: newStatus });
    } catch (error) {
      console.error("Failed to update task status:", error);
    }
  };

  const toggleAssignee = (userId: string) => {
    setTaskForm((prev) => ({
      ...prev,
      assignees: prev.assignees.includes(userId)
        ? prev.assignees.filter((id) => id !== userId)
        : [...prev.assignees, userId],
    }));
  };

  return (
    <>
      <div style={{ marginBottom: "20px" }}>
        <button className="btn-small" onClick={() => setShowModal(true)}>
          Add Task
        </button>
      </div>

      <div className="kanban-board">
        <div
          className="kanban-column"
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, "todo")}
        >
          <h3>To Do ({columns.todo.length})</h3>
          {columns.todo.map((task) => (
            <div
              key={task._id}
              draggable
              onDragStart={(e) => handleDragStart(e, task._id)}
            >
              <TaskCard task={task} currentUser={currentUser} />
            </div>
          ))}
        </div>

        <div
          className="kanban-column"
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, "inprogress")}
        >
          <h3>In Progress ({columns.inprogress.length})</h3>
          {columns.inprogress.map((task) => (
            <div
              key={task._id}
              draggable
              onDragStart={(e) => handleDragStart(e, task._id)}
            >
              <TaskCard task={task} currentUser={currentUser} />
            </div>
          ))}
        </div>

        <div
          className="kanban-column"
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, "done")}
        >
          <h3>Done ({columns.done.length})</h3>
          {columns.done.map((task) => (
            <div
              key={task._id}
              draggable
              onDragStart={(e) => handleDragStart(e, task._id)}
            >
              <TaskCard task={task} currentUser={currentUser} />
            </div>
          ))}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Create New Task</h2>
            <form onSubmit={handleCreateTask}>
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  value={taskForm.title}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, title: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  className="textarea"
                  value={taskForm.description}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, description: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <label>Assignees</label>
                <div className="checkbox-group">
                  {users.map((user) => (
                    <div key={user.id} className="checkbox-item">
                      <input
                        type="checkbox"
                        id={user.id}
                        checked={taskForm.assignees.includes(user.id)}
                        onChange={() => toggleAssignee(user.id)}
                      />
                      <label htmlFor={user.id}>{user.name}</label>
                    </div>
                  ))}
                </div>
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
    </>
  );
}
