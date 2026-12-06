import { AuthResponse, User } from "@/types/user";
import { isEmailIdentifier, normalizeSyrianPhone } from "@/utils/phone";
import { api } from "./api";

export type RegisterPayload = {
  name: string;
  email?: string;
  phone_number: string;
  password: string;
  password_confirmation: string;
  role: "customer" | "seller";
};

/** إيميل إذا فيه @، غير هيك رقم سوري بصيغة +9639XXXXXXXX */
function toIdentifier(input: string) {
  const value = input.trim();
  return isEmailIdentifier(value)
    ? { email: value.toLowerCase() }
    : { phone_number: normalizeSyrianPhone(value) };
}

export const authService = {
  /** تسجيل الدخول بالإيميل أو برقم الموبايل */
  login: async (identifier: string, password: string) => {
    const credentials = toIdentifier(identifier);

    const { data } = await api.post<AuthResponse>("/auth/login", {
      ...credentials,
      password,
    });
    return data;
  },

  register: async (payload: RegisterPayload) => {
    const { data } = await api.post<AuthResponse>("/auth/register", payload);
    return data;
  },

  verifyOtp: async (otp: string) => {
    const { data } = await api.post<{ message?: string; user?: User }>(
      "/auth/verify-otp",
      { otp },
    );
    return data;
  },

  resendOtp: async () => {
    const { data } = await api.post<{ message?: string }>("/auth/resend-otp");
    return data;
  },

  logout: async () => {
    await api.post("/auth/logout");
  },

  me: async () => {
    const { data } = await api.get("/profile");
    return (data.user ?? data.data ?? data) as User;
  },

  // استرجاع كلمة المرور بالإيميل أو بالرقم، والكود بيوصل عواتساب الرقم المؤكَّد
  forgotPassword: async (identifier: string) => {
    const { data } = await api.post('/auth/forgot-password', toIdentifier(identifier));
    return data;
  },

  resetPassword: async (payload: {
    identifier: string;
    otp: string;
    password: string;
    password_confirmation: string;
  }) => {
    const { identifier, ...rest } = payload;
    const { data } = await api.post('/auth/reset-password', {
      ...toIdentifier(identifier),
      ...rest,
    });
    return data;
  },
};
