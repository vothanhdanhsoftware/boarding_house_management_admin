import type { FormInstance } from "antd";
import type { Rule } from "antd/es/form";
import { z } from "zod";

/**
 * Tạo Ant Design Form Rule từ một field trong Zod object schema.
 * Dùng chung cho mọi module sử dụng Ant Design Form + Zod.
 */
export function createZodFieldRule<T extends z.ZodRawShape>(
  schema: z.ZodObject<T>,
  fieldName: keyof T & string,
): Rule {
  return {
    validator: async (_, value) => {
      const fieldSchema = schema.shape[fieldName] as z.ZodType;
      const result = fieldSchema.safeParse(value);

      if (!result.success) {
        const firstIssue = result.error.issues[0];
        throw new Error(firstIssue?.message || "Dữ liệu không hợp lệ");
      }
    },
  };
}

/**
 * Validate toàn bộ form values bằng Zod schema và map lỗi vào Ant Design Form.
 */
export function validateZodForm<T extends z.ZodType>(
  schema: T,
  values: unknown,
  form?: FormInstance,
): z.infer<T> | null {
  const result = schema.safeParse(values);
  if (result.success) {
    return result.data;
  }

  if (form) {
    const fieldErrorsMap = new Map<string, string[]>();
    for (const issue of result.error.issues) {
      const fieldKey = issue.path[0];
      if (typeof fieldKey === "string" || typeof fieldKey === "number") {
        const key = String(fieldKey);
        const existing = fieldErrorsMap.get(key) || [];
        existing.push(issue.message);
        fieldErrorsMap.set(key, existing);
      }
    }

    form.setFields(
      Array.from(fieldErrorsMap.entries()).map(([name, errors]) => ({
        name,
        errors,
      })),
    );
  }

  return null;
}

/**
 * Tạo Zod schema cho chuỗi bắt buộc, xử lý null/undefined từ Ant Design Input.
 */
export function requiredString(
  requiredMessage: string,
  customize?: (schema: z.ZodString) => z.ZodString,
) {
  const base = z
    .string({ error: requiredMessage })
    .trim()
    .min(1, requiredMessage);
  const inner = customize ? customize(base) : base;

  return z.preprocess(
    (val) => (val === null || val === undefined ? "" : val),
    inner,
  );
}

/**
 * Tạo Zod schema cho số bắt buộc, xử lý null/undefined/chuỗi rỗng từ Ant Design InputNumber/Select.
 */
export function requiredNumber(
  requiredMessage: string,
  invalidMessage = "Giá trị phải là số hợp lệ",
  customize?: (schema: z.ZodNumber) => z.ZodNumber,
) {
  const base = z.number({
    error: (issue) =>
      issue.input === undefined ? requiredMessage : invalidMessage,
  });
  const inner = customize ? customize(base) : base;

  return z.preprocess((val) => {
    if (val === "" || val === null || val === undefined) return undefined;
    const num = typeof val === "number" ? val : Number(val);
    return Number.isNaN(num) ? Symbol.for("invalid-number") : num;
  }, inner);
}
