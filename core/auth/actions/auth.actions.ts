import { productsAPI } from "@/core/api/productsApi";
import { User } from "../interfaces/user.interface";

export interface AuthResponse {
  id: string;
  email: string;
  fullName: string;
  isActive: boolean;
  roles: string[];
  token: string;
}

const returnUserToken = (data: AuthResponse) => {
  const { email, token, fullName, isActive, roles, id } = data;
  const user: User = {
    id,
    email,
    fullName,
    isActive,
    roles,
  };
  return { user, token };
};

export const authLogin = async (email: string, password: string) => {
  email = email.toLowerCase();

  try {
    const { data } = await productsAPI.post<AuthResponse>("/auth/login", {
      email,
      password,
    });

    console.log(data);

    return returnUserToken(data);
  } catch (error) {
    console.log(error);
    console.log(JSON.stringify(error));
    // throw new Error('User and/or password not valid');
    return null;
  }
};

export const authCheckStatus = async () => {
  try {
    const { data } = await productsAPI.get<AuthResponse>("/auth/check-status");

    return returnUserToken(data);
  } catch (error) {
    return null;
  }
};
