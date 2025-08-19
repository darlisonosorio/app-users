import BaseService from "host/BaseService";
import type { ListUserResult } from '../models/listUser';
import type { UserForm } from "../models/userForm";
import type { User } from "../models/user";

const usersService = new BaseService("/users");

export async function fetchUsers(page: number, limit: number, search: string = ''): Promise<ListUserResult> {
  return (await usersService.get("/", { params: { page, limit, search } })).data;
}

export async function getUser(id: number): Promise<User> {
  return (await usersService.get(`/${id}`)).data;
}

export async function deleteUser(id: number): Promise<void> {
  await usersService.delete(`/${id}`);
}

export async function createUser(userForm: UserForm): Promise<number> {
  const response = await usersService.post('/', userForm);
  
  if (response.status < 200 || response.status > 305) {
    throw new Error(response.data?.message || 'Erro na requisição');
  }

  return response.data;
}

export async function updateUser(id: number, userForm: UserForm): Promise<void> {
  const response = await usersService.put(`/${id}`, userForm);

  if (response.status < 200 || response.status > 305) {
    throw new Error(response.data?.message || 'Erro na requisição');
  }

  return response.data;
}