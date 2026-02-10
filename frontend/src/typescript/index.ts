export interface User {
  id: string;
  name: string;
  email: string;
  company: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Project {
  _id: string;
  name: string;
  company: string;
  createdBy: {
    _id: string;
    name: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ActiveUser {
  user: {
    _id: string;
    name: string;
    email: string;
  };
  startedAt: string;
}

export interface Task {
  _id: string;
  title: string;
  description: string;
  status: "todo" | "inprogress" | "done";
  assignees: User[];
  project: string;
  activeUsers: ActiveUser[];
  totalTime: number;
  createdAt: string;
  updatedAt: string;
}

export interface TaskFormData {
  title: string;
  description: string;
  assignees: string[];
}

export interface RegisterFormData {
  name: string;
  email: string;
  password: string;
}

export interface LoginFormData {
  email: string;
  password: string;
}
