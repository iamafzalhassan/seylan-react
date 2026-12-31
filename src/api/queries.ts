import { mutationOptions, queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";

import type { Bank } from "@/domain/bank";

import type { BankApi, Change } from "./bankApi";
import { useBankApi } from "./BankApiContext";

export const bankQuery = (api: BankApi) => queryOptions({ queryFn: api.getBank, queryKey: ["bank"], staleTime: Infinity });

export const useBank = (): Bank => useSuspenseQuery(bankQuery(useBankApi())).data;

export function useChangeBank(onDone?: (bank: Bank) => void) {
  const api = useBankApi();
  const queryClient = useQueryClient();

  const finish = (bank: Bank) => {
    queryClient.setQueryData(bankQuery(api).queryKey, bank);
    onDone?.(bank);
  };

  return useMutation(mutationOptions({ mutationFn: api.submitChange, onSuccess: finish }));
}

export function useChangeNow(): (change: Change) => void {
  const api = useBankApi();
  const queryClient = useQueryClient();

  return (change) => void queryClient.setQueryData(bankQuery(api).queryKey, api.changeNow(change));
}

export function useSendTransfer() {
  const api = useBankApi();
  const queryClient = useQueryClient();

  return useMutation(mutationOptions({ mutationFn: api.sendTransfer, onSuccess: ({ bank }) => queryClient.setQueryData(bankQuery(api).queryKey, bank) }));
}

export const useConfirmCheck = () => useMutation(mutationOptions({ mutationFn: useBankApi().confirmCheck }));
