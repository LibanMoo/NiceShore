import { createContext } from "react";
import type { User } from "../api/types";

export type SignUpInput = {
  full_name: string;
  email: string;
  password: string;
  dob: string;
}; // dob: YYYY-MM-DD

export type AuthValue = {
  user: User | null;
  signIn: (email: string, password: string) => Promise<void>;
  /** Resolves false if the account was created but the user must log in. */
  signUp: (input: SignUpInput) => Promise<boolean>;
  signOut: () => void;
};

export const AuthContext = createContext<AuthValue | null>(null);
