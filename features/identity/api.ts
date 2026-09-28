import { z } from "zod";
import { request } from "@/lib/http/validated-request";
import {
  accountUserSchema,
  loginResultSchema,
  endUserSchema,
  endUserProfileSchema,
  deleteAccountResultSchema,
} from "@/features/identity/contracts";
import type {
  RegisterDto,
  LoginDto,
  SignUpOtpDto,
  ValidateOtpDto,
  CreateUserDto,
  DeleteAccountDto,
  EndUserLoginDto,
} from "@/features/identity/contracts";
export const identityApi = {
  register: (dto: RegisterDto) =>
    request(accountUserSchema, "/home-care/register", {
      method: "POST",
      body: JSON.stringify(dto),
      _skipAuth: true,
      _skipAuthRedirect: true,
    }),
  login: (dto: LoginDto) =>
    request(loginResultSchema, "/home-care/portal/login", {
      method: "POST",
      body: JSON.stringify(dto),
      _skipAuth: true,
      _skipAuthRedirect: true,
    }),
  signUpOtp: (dto: SignUpOtpDto) =>
    request(z.null().or(z.undefined()), "/auth/signUp-otp", {
      method: "POST",
      body: JSON.stringify(dto),
      _skipAuth: true,
      _skipAuthRedirect: true,
    }),
  validateOtp: (dto: ValidateOtpDto) =>
    request(z.boolean(), "/auth/validate-otp", {
      method: "POST",
      body: JSON.stringify(dto),
      _skipAuth: true,
      _skipAuthRedirect: true,
    }),
  createUser: (dto: CreateUserDto) =>
    request(endUserSchema, "/users/create-user", {
      method: "POST",
      body: JSON.stringify(dto),
      _skipAuth: true,
      _skipAuthRedirect: true,
    }),
  getByEmail: (email: string, signal?: AbortSignal) =>
    request(endUserProfileSchema, `/users/getByEmail/${encodeURIComponent(email)}`, { signal }),
  deleteAccount: (dto: DeleteAccountDto) =>
    request(deleteAccountResultSchema, "/users/delete-account", {
      method: "POST",
      body: JSON.stringify(dto),
      _skipAuth: true,
      _skipAuthRedirect: true,
    }),
  patientLogin: (dto: EndUserLoginDto) =>
    request(endUserSchema, "/auth/login", {
      method: "POST",
      body: JSON.stringify(dto),
      _skipAuth: true,
      _skipAuthRedirect: true,
    }),
};
