import { useCallback, useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { QueryKey } from "@tanstack/react-query";
import { Form, message } from "antd";
import { handleRequestError } from "../../../utils/handleRequestError";

interface UseSettingsPanelOptions<TValues extends object, TData> {
  /** Dữ liệu đã lưu trên server */
  data?: TData | null;
  loading: boolean;
  toFormValues: (data?: TData | null) => TValues;
  save: (values: TValues) => Promise<unknown>;
  queryKey: QueryKey;
  successMessage: string;
  onDirtyChange?: (dirty: boolean) => void;
}

/**
 * Gom logic dùng chung cho mỗi tab cài đặt có form:
 * đồng bộ dữ liệu server -> form, theo dõi thay đổi, lưu, hoàn tác.
 */
export function useSettingsPanel<TValues extends object, TData>({
  data,
  loading,
  toFormValues,
  save,
  queryKey,
  successMessage,
  onDirtyChange,
}: UseSettingsPanelOptions<TValues, TData>) {
  const queryClient = useQueryClient();
  const [form] = Form.useForm<TValues>();
  const [dirty, setDirtyState] = useState(false);

  const setDirty = useCallback(
    (value: boolean) => {
      setDirtyState(value);
      onDirtyChange?.(value);
    },
    [onDirtyChange],
  );

  useEffect(() => {
    if (loading) return;
    form.setFieldsValue(toFormValues(data) as never);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, loading, form]);

  const mutation = useMutation({
    mutationFn: save,
    onSuccess: async () => {
      message.success(successMessage);
      setDirty(false);
      await queryClient.invalidateQueries({ queryKey });
    },
    onError: (error) => handleRequestError(error, form),
  });

  const reset = () => {
    const values = toFormValues(data);
    form.setFieldsValue(values as never);
    form.setFields(
      Object.keys(values).map((name) => ({ name, errors: [] })) as never,
    );
    setDirty(false);
  };

  return {
    form,
    dirty,
    saving: mutation.isPending,
    markDirty: () => setDirty(true),
    submit: (values: TValues) => mutation.mutate(values),
    reset,
  };
}
