import { PaymentInfo, paymentService } from "@/services/payment";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const KEY = ["payment-info"];

export function usePaymentInfo() {
  return useQuery({
    queryKey: KEY,
    queryFn: paymentService.get,
    staleTime: 5 * 60 * 1000,
  });
}

export function useAdminPaymentInfo() {
  return useQuery({
    queryKey: ["admin", ...KEY],
    queryFn: paymentService.adminGet,
  });
}

export function useUpdatePaymentInfo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: PaymentInfo) => paymentService.adminUpdate(payload),
    onSuccess: (info) => {
      qc.setQueryData(["admin", ...KEY], info);
      qc.setQueryData(KEY, info);
    },
  });
}
