import { z } from "zod";
import { ServiceType, ServiceUnit } from "../types/service";
import { SERVICE_TYPE_UNIT_MAP } from "../pages/Service/constants";
import { requiredNumber, requiredString } from "./zodFormRule";

export const serviceSchema = z
  .object({
    name: requiredString("Vui lòng nhập tên dịch vụ", (s) =>
      s.max(100, "Tên dịch vụ tối đa 100 ký tự"),
    ),

    type: z.enum(ServiceType, {
      error: "Vui lòng chọn loại dịch vụ",
    }),

    unit: z.enum(ServiceUnit, {
      error: "Vui lòng chọn đơn vị tính",
    }),

    unitPrice: requiredNumber(
      "Vui lòng nhập đơn giá",
      "Đơn giá phải là số",
      (s) => s.min(0, "Đơn giá không được âm"),
    ),

    description: z
      .string()
      .max(1000, "Mô tả tối đa 1000 ký tự")
      .nullish()
      .transform((val) => val?.trim() ?? undefined),
  })
  .superRefine((data, ctx) => {
    const allowedUnits = SERVICE_TYPE_UNIT_MAP[data.type];
    if (allowedUnits && !allowedUnits.includes(data.unit)) {
      ctx.addIssue({
        code: "custom",
        path: ["unit"],
        message: "Đơn vị tính không phù hợp với loại dịch vụ đã chọn",
      });
    }
  });

export type ServiceValidationValues = z.infer<typeof serviceSchema>;
