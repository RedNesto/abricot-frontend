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

export type ApiResponse<ResponseData> = {
  success: boolean,
  message: string,
  error?: ApiErrorCode,
  data: ResponseData,
}

export type ValidationErrorData = {
  errors: string[],
}

export type PublicUser = {
  id: string,
  email: string,
  name: string,
  createdAt: string,
}

export type UserProfile = {
  id: string,
  email: string,
  name: string,
  createdAt: string,
  updatedAt: string,
}

export type MemberRole = "ADMIN" | "CONTRIBUTOR"

export type Project = {
  id: string,
  name: string,
  description: string,
  ownerId: string,
  owner: PublicUser,
  members: ProjectMember[],
  _count: { tasks: number },
  userRole: MemberRole,
  createdAt: string,
  updatedAt: string,
}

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
  description: string,
  status: TaskStatus,
  priority: TaskPriority,
  dueDate: string,
  createdAt: string,
  updatedAt: string,
  projectId: string,
  creatorId: string,
  creator: PublicUser,
  project: Project,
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

const baseUrl = "http://localhost:8000";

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

export function updateLoginUserData(data: PublicUser) {
  let authData = getAuthData();
  if (authData) {
    setAuthData({
      user: { id: data.id, name: data.name, email: data.email, createdAt: data.createdAt },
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
  return fetch(baseUrl + route, {
    method,
    headers,
    body: data ? JSON.stringify(data) : null,
  }).then(res => res.json() as Promise<ApiResponse<ResponseData>>)
    .then(res => {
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
} | ValidationErrorData

export type LoginData = {
  user: PublicUser,
  token: string,
}

export type LoginResponseData = LoginData | ValidationErrorData

export type GetProfileResponseData = {
  user: UserProfile,
}

export type EditProfileRequestData = {
  name?: string,
  email?: string,
  password?: string,
};

export type EditProfileResponseData = GetProfileResponseData | ValidationErrorData;

export const auth = {
  register: (data: RegisterRequestData): Promise<ApiResponse<LoginResponseData>> => {
    return doRequest<LoginResponseData>("/auth/register", "POST", data, false)
      .then(response => {
        if ("token" in response.data) {
          setAuthData(response.data);
          console.debug(`Token JWT mis à jour pour l'utilisateur ${response.data.user.email} suite à une inscription`);
        }
        return response;
      });
  },
  login: (data: LoginRequestData): Promise<ApiResponse<LoginResponseData>> => {
    return doRequest<LoginResponseData>("/auth/login", "POST", data, false)
      .then(response => {
        if ("token" in response.data) {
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
    return doRequest<GetProfileResponseData>("/auth/profile", "PUT", data);
  },
};


export type GetAssignedTasksReponseData = {
  tasks: Task[],
}

export const dashboard = {
  getAssignedTasks: (): Promise<ApiResponse<GetAssignedTasksReponseData>> => {
    return doRequest<GetAssignedTasksReponseData>("/dashboard/assigned-tasks", "GET");
  },
};

type GetProjectsResponseData = {
  projects: Project[],
}

export const projects = {
  getProjects: (): Promise<ApiResponse<GetProjectsResponseData>> => {
    return doRequest<GetProjectsResponseData>("/projects", "GET");
  },
};

export const allApis = { auth, dashboard, projects };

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
