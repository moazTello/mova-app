import { api } from "./api";

export type PaymentMethod = { label: string; value: string };

export type PaymentInfo = {
  methods: PaymentMethod[];
  account_name: string;
};

function normalize(data: any): PaymentInfo {
  const root = data?.data ?? data;
  return {
    methods: Array.isArray(root?.methods) ? root.methods : [],
    account_name: root?.account_name ?? "",
  };
}

export const paymentService = {
  /** حسابات الأدمن اللي بيحوّل عليها الزبون */
  get: async () => normalize((await api.get("/payment-info")).data),

  adminGet: async () =>
    normalize((await api.get("/admin/settings/payment-info")).data),

  adminUpdate: async (payload: PaymentInfo) =>
    normalize((await api.put("/admin/settings/payment-info", payload)).data),
};
