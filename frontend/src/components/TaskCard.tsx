"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Task, User } from "@/typescript/index";

interface TaskCardProps {
  task: Task;
  currentUser: User | null;
}

export default function TaskCard({ task, currentUser }: TaskCardProps) {
  const [displayTime, setDisplayTime] = useState(0);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    const userIsActive = task.activeUsers?.some(
      (au) => au.user._id === currentUser?.id,
    );
    setIsActive(userIsActive);

    let interval: NodeJS.Timeout;

    if (task.activeUsers && task.activeUsers.length > 0) {
      interval = setInterval(() => {
        const now = Date.now();

        const currentActiveTime = task.activeUsers.reduce((total, au) => {
          const userWorkTime = now - new Date(au.startedAt).getTime();
          return total + userWorkTime;
        }, 0);

        setDisplayTime(task.totalTime + currentActiveTime);
      }, 100);
    } else {
      setDisplayTime(task.totalTime);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [task, currentUser]);

  const formatTime = (ms: number): string => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
  };

  const handleTimer = async () => {
    const endpoint = isActive ? "stop" : "start";

    try {
      await api.post(`/api/tasks/${task._id}/${endpoint}`, {});
    } catch (error) {
      console.error("Failed to toggle timer:", error);
    }
  };

  return (
    <div className="task-card">
      <h4>{task.title}</h4>
      {task.description && <p>{task.description}</p>}

      {task.assignees && task.assignees.length > 0 && (
        <div className="task-assignees">
          {task.assignees.map((assignee) => (
            <span key={assignee.id} className="assignee-tag">
              {assignee.name}
            </span>
          ))}
        </div>
      )}

      <div className="task-timer">
        <div>
          <div className="timer-display">{formatTime(displayTime)}</div>
          {task.activeUsers && task.activeUsers.length > 0 && (
            <div className="active-users">
              {task.activeUsers.map((au) => au.user.name).join(", ")} working
            </div>
          )}
        </div>
        <button
          className={`timer-btn ${isActive ? "timer-btn-stop" : "timer-btn-start"}`}
          onClick={handleTimer}
        >
          {isActive ? "Stop" : "Start"}
        </button>
      </div>
    </div>
  );
}
