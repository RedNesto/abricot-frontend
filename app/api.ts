"use client";

import { redirect, RedirectType } from "next/navigation";
import jwt, { JwtPayload } from "jsonwebtoken";
import { DependencyList, startTransition, useEffect, useState } from "react";

export type ApiErrorCode =
// 400
  "VALIDATION_ERROR" | "INVALID_JSON" | "INVALID_QUERY" | "INVALID_ASSIGNEES" |
  // 401
  "UNAUTHORIZED" | "INVALID_CREDENTIALS" | "INVALID_CURRENT_PASSWORD" |
  // 403
  "FORBIDDEN" |
  // 404
  "NOT_FOUND" | "PROJECT_NOT_FOUND" | "TASK_NOT_FOUND" | "COMMENT_NOT_FOUND" | "USER_NOT_FOUND" | "MEMBER_NOT_FOUND" |
  // 409
  "EMAIL_ALREADY_EXISTS" | "USER_ALREADY_MEMBER" |
  // 500
  "INTERNAL_SERVER_ERROR";

export type ApiResponse<ResponseData = undefined> = {
  success: boolean,
  message: string,
  error?: ApiErrorCode,
  data: ResponseData,
}

export type ValidationErrorData = {
  errors: { field: string, message: string }[],
}

export type PublicUser = {
  id: string,
  email: string,
  name: string | null,
}

export type UserProfile = PublicUser & {
  createdAt: string,
  updatedAt: string,
}

export type MemberRole = "ADMIN" | "CONTRIBUTOR"

export type Project = {
  id: string,
  name: string,
  description: string | null,
  ownerId: string,
  owner: PublicUser,
  members: ProjectMember[],
  _count: { tasks: number },
  userRole: MemberRole,
  createdAt: string,
  updatedAt: string,
}

export type ProjectWithTasks = Project & { tasks: Task[] }

export type ProjectMember = {
  id: string,
  role: MemberRole,
  joinedAt: string,
  userId: string,
  projectId: string,
  user: PublicUser
}

export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE" | "CANCELLED"
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT"

export type Task = {
  id: string,
  title: string,
  description: string | null,
  status: TaskStatus,
  priority: TaskPriority,
  dueDate: string | null,
  createdAt: string,
  updatedAt: string,
  projectId: string,
  creatorId: string,
  creator: PublicUser,
  project: Pick<Project, "id" | "name">,
  assignees: TaskAssignee[],
  comments: TaskComment[],
}

export type TaskAssignee = {
  id: string,
  taskId: string,
  userId: string,
  assignedAt: string,
  user: PublicUser,
}

export type TaskComment = {
  id: string,
  content: string,
  taskId: string,
  authorId: string,
  author: PublicUser,
  createdAt: string,
  updatedAt: string,
}

export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE"

const authDataKey = "authData";
let authData: LoginData | null = null;

export function isAuthenticated(): boolean {
  let token = getAuthData()?.token;
  return typeof token === "string" && isTokenValid(token);
}

function isTokenValid(token: string) {
  const decodedToken = jwt.decode(token) as JwtPayload;
  if (decodedToken.exp && decodedToken.exp < Math.floor(Date.now() / 1000)) {
    return false; // Token expiré
  }

  console.debug("Token valide, expire le %s", new Date(decodedToken.exp! * 1000).toLocaleString("fr-FR"));
  return true;
}

function getAuthData(): LoginData | null {
  if (authData !== null) {
    return authData;
  }

  let storedData = localStorage?.getItem(authDataKey);
  if (!storedData) {
    return null;
  }

  try {
    authData = JSON.parse(storedData);
    return authData;
  } catch (e) {
    console.error("Erreur durant la lecture des données de connexion sauvegardées : %s", e);
  }

  return null;
}

function setAuthData(data: LoginData) {
  authData = data;
  localStorage.setItem(authDataKey, JSON.stringify(data));
}

export function clearAuthData() {
  authData = null;
  localStorage.removeItem(authDataKey);
}

export function getLoginUserData() {
  return getAuthData()?.user;
}

export function updateLoginUserData(data: UserProfile) {
  let authData = getAuthData();
  if (authData) {
    setAuthData({
      user: { id: data.id, name: data.name, email: data.email, createdAt: data.createdAt, updatedAt: data.updatedAt },
      token: authData.token,
    });
  }
}

function doRequest<ResponseData>(route: string, method: HttpMethod, data: object | null = null, authenticated: boolean = true): Promise<ApiResponse<ResponseData>> {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };
  if (authenticated) {
    if (!isAuthenticated()) {
      return Promise.reject(`La requête à ${route} requiert d'être connecté`);
    }
    headers["Authorization"] = "Bearer " + getAuthData()?.token;
  }
  const baseUrl = "http://" + window.location.hostname + ":8000";
  return fetch(baseUrl + route, {
    method,
    headers,
    body: data ? JSON.stringify(data) : null,
  }).then(res => res.json() as Promise<ApiResponse<ResponseData>>)
    .then(res => {
      if (!res.success) {
        console.debug("Requête : %o\nRéponse : %o", { url: baseUrl + route, method, data }, res);
      }

      if (!res.success && res.error === "UNAUTHORIZED") {
        redirect("/login", RedirectType.push);
      }
      return res;
    });
}


export type RegisterRequestData = {
  email: string,
  password: string,
  name?: string,
}

export type LoginRequestData = {
  email: string,
  password: string,
}

export type LoginData = {
  user: UserProfile,
  token: string,
}

export type LoginResponseData = LoginData | ValidationErrorData

export type GetProfileResponseData = {
  user: UserProfile,
}

export type EditProfileRequestData = {
  name?: string,
  email?: string,
};

export type EditProfileResponseData = GetProfileResponseData | ValidationErrorData;

export type ChangePasswordRequestData = {
  currentPassword: string,
  newPassword: string,
}

export const auth = {
  register: (data: RegisterRequestData): Promise<ApiResponse<LoginResponseData>> => {
    return doRequest<LoginResponseData>("/auth/register", "POST", data, false)
      .then(response => {
        if (response.data && "token" in response.data) {
          setAuthData(response.data);
          console.debug(`Token JWT mis à jour pour l'utilisateur ${response.data.user.email} suite à une inscription`);
        }
        return response;
      });
  },
  login: (data: LoginRequestData): Promise<ApiResponse<LoginResponseData>> => {
    return doRequest<LoginResponseData>("/auth/login", "POST", data, false)
      .then(response => {
        if (response.data && "token" in response.data) {
          setAuthData(response.data);
          console.debug(`Token JWT mis à jour pour l'utilisateur ${response.data.user.email} suite à une connexion`);
        }
        return response;
      });
  },
  getProfile: (): Promise<ApiResponse<GetProfileResponseData>> => {
    return doRequest<GetProfileResponseData>("/auth/profile", "GET");
  },
  editProfile: (data: EditProfileRequestData): Promise<ApiResponse<EditProfileResponseData>> => {
    return doRequest<EditProfileResponseData>("/auth/profile", "PUT", data);
  },
  changePassword: (data: ChangePasswordRequestData): Promise<ApiResponse<undefined | ValidationErrorData>> => {
    return doRequest("/auth/password", "PUT", data);
  },
};


export type SearchUsersResponseData = {
  users: PublicUser[],
}

export const users = {
  search: (query: string): Promise<ApiResponse<SearchUsersResponseData>> => {
    return doRequest<SearchUsersResponseData>(`/users/search?query=${encodeURIComponent(query)}`, "GET");
  },
};


export type GetAssignedTasksReponseData = {
  tasks: Task[],
}

export type GetProjectsWithTasksResponseData = {
  projects: ProjectWithTasks[],
}

export type DashboardStatsResponseData = {
  stats: {
    tasks: {
      total: number,
      urgent: number,
      overdue: number,
      byStatus: Partial<Record<TaskStatus, number>>,
    },
    projects: {
      total: number,
    },
  },
}

export const dashboard = {
  getAssignedTasks: (): Promise<ApiResponse<GetAssignedTasksReponseData>> => {
    return doRequest<GetAssignedTasksReponseData>("/dashboard/assigned-tasks", "GET");
  },
  getProjectsWithTasks: (): Promise<ApiResponse<GetProjectsWithTasksResponseData>> => {
    return doRequest<GetProjectsWithTasksResponseData>("/dashboard/projects-with-tasks", "GET");
  },
  getStats: (): Promise<ApiResponse<DashboardStatsResponseData>> => {
    return doRequest<DashboardStatsResponseData>("/dashboard/stats", "GET");
  },
};


type GetProjectsResponseData = {
  projects: Project[],
}

export type CreateProjectRequestData = {
  name: string,
  description?: string,
  contributors?: string[],
}

export type EditProjectRequestData = {
  name?: string,
  description?: string,
}

export type ProjectResponseData = {
  project: Project,
}

export type GetProjectResponseData = {
  project: ProjectWithTasks,
}

export type CreateContributorRequestData = {
  email: string,
  role?: MemberRole,
}

export type ContributorResponseData = {
  member: ProjectMember,
}

export const projects = {
  getProjects: (): Promise<ApiResponse<GetProjectsResponseData>> => {
    return doRequest<GetProjectsResponseData>("/projects", "GET");
  },
  createProject: (data: CreateProjectRequestData): Promise<ApiResponse<ProjectResponseData>> => {
    return doRequest<ProjectResponseData>("/projects", "POST", data);
  },
  getProject: (projectId: string): Promise<ApiResponse<GetProjectResponseData>> => {
    return doRequest<GetProjectResponseData>(`/projects/${encodeURIComponent(projectId)}`, "GET");
  },
  editProject: (projectId: string, data: EditProjectRequestData): Promise<ApiResponse<ProjectResponseData>> => {
    return doRequest<ProjectResponseData>(`/projects/${encodeURIComponent(projectId)}`, "PUT", data);
  },
  deleteProject: (projectId: string): Promise<ApiResponse> => {
    return doRequest(`/projects/${encodeURIComponent(projectId)}`, "DELETE");
  },
  addContributor: (projectId: string, data: CreateContributorRequestData): Promise<ApiResponse<ContributorResponseData>> => {
    return doRequest<ContributorResponseData>(`/projects/${encodeURIComponent(projectId)}/contributors`, "POST", data);
  },
  removeContributor: (projectId: string, userId: string): Promise<ApiResponse> => {
    return doRequest(`/projects/${encodeURIComponent(projectId)}/contributors/${encodeURIComponent(userId)}`, "DELETE");
  },
};


export type TasksResponseData = {
  tasks: Task[],
}

export type TaskResponseData = {
  task: Task,
}

export type CreateTaskRequestData = {
  title: string,
  description?: string,
  status: TaskStatus,
  priority: TaskPriority,
  dueDate?: string,
  assigneeIds?: string[],
}

export type EditTaskRequestData = {
  title?: string,
  description?: string,
  status?: TaskStatus,
  priority?: TaskPriority,
  dueDate?: string,
  assigneeIds?: string[],
}

export const tasks = {
  getTasks: (projectId: string): Promise<ApiResponse<TasksResponseData>> => {
    return doRequest<TasksResponseData>(`/projects/${encodeURIComponent(projectId)}/tasks`, "GET");
  },
  createTask: (projectId: string, data: CreateTaskRequestData): Promise<ApiResponse<TaskResponseData>> => {
    return doRequest<TaskResponseData>(`/projects/${encodeURIComponent(projectId)}/tasks`, "POST", data);
  },
  getTask: (projectId: string, taskId: string): Promise<ApiResponse<TaskResponseData>> => {
    return doRequest<TaskResponseData>(`/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}`, "GET");
  },
  editTask: (projectId: string, taskId: string, data: EditTaskRequestData): Promise<ApiResponse<TaskResponseData>> => {
    return doRequest<TaskResponseData>(`/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}`, "PUT", data);
  },
  deleteTask: (projectId: string, taskId: string): Promise<ApiResponse> => {
    return doRequest(`/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}`, "DELETE");
  },
};


export type CommentsResponseData = {
  comments: TaskComment[],
}

export type CommentResponseData = {
  comment: TaskComment,
}

export type CommentRequestData = {
  content: string,
}

export const comments = {
  getComments: (projectId: string, taskId: string): Promise<ApiResponse<CommentsResponseData>> => {
    return doRequest<CommentsResponseData>(`/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/comments`, "GET");
  },
  createComment: (projectId: string, taskId: string, data: CommentRequestData): Promise<ApiResponse<CommentResponseData>> => {
    return doRequest<CommentResponseData>(`/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/comments`, "POST", data);
  },
  getComment: (projectId: string, taskId: string, commentId: string): Promise<ApiResponse<CommentResponseData>> => {
    return doRequest<CommentResponseData>(`/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/comments/${encodeURIComponent(commentId)}`, "GET");
  },
  editComment: (projectId: string, taskId: string, commentId: string, data: CommentRequestData): Promise<ApiResponse<CommentResponseData>> => {
    return doRequest<CommentResponseData>(`/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/comments/${encodeURIComponent(commentId)}`, "PUT", data);
  },
  deleteComment: (projectId: string, taskId: string, commentId: string): Promise<ApiResponse> => {
    return doRequest(`/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/comments/${encodeURIComponent(commentId)}`, "DELETE");
  },
};

export const allApis = { auth, users, dashboard, projects, tasks, comments };

export function useApi<Type>(
  callback: (api: typeof allApis) => PromiseLike<Type>,
  defaultValue: Type | (() => Type),
  deps?: DependencyList,
): Type {
  const [value, setValue] = useState<Type>(defaultValue);
  useEffect(() => {
    startTransition(async () => setValue(await callback(allApis)));
  }, deps);
  return value;
}
