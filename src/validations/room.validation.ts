import { z } from "zod";
import { requiredNumber, requiredString } from "./zodFormRule";

export const roomSchema = z.object({
  boardingHouseId: requiredNumber(
    "Vui lòng chọn nhà trọ",
    "Nhà trọ không hợp lệ",
    (s) => s.int("Nhà trọ không hợp lệ").positive("Vui lòng chọn nhà trọ"),
  ),

  roomCode: requiredString("Vui lòng nhập mã phòng", (s) =>
    s.max(50, "Mã phòng tối đa 50 ký tự"),
  ),

  name: requiredString("Vui lòng nhập tên phòng", (s) =>
    s.max(100, "Tên phòng tối đa 100 ký tự"),
  ),

  floor: requiredNumber("Vui lòng nhập tầng", "Tầng phải là số", (s) =>
    s
      .int("Tầng phải là số nguyên dương")
      .min(1, "Tầng phải lớn hơn hoặc bằng 1"),
  ),

  area: requiredNumber("Vui lòng nhập diện tích", "Diện tích phải là số", (s) =>
    s.positive("Diện tích phải lớn hơn 0"),
  ),

  capacity: requiredNumber(
    "Vui lòng nhập sức chứa",
    "Sức chứa phải là số",
    (s) =>
      s
        .int("Sức chứa phải là số nguyên dương")
        .min(1, "Sức chứa phải ít nhất 1 người"),
  ),

  price: requiredNumber("Vui lòng nhập giá thuê", "Giá thuê phải là số", (s) =>
    s.positive("Giá thuê phải lớn hơn 0"),
  ),

  deposit: requiredNumber(
    "Vui lòng nhập tiền cọc",
    "Tiền cọc phải là số",
    (s) => s.min(0, "Tiền cọc không được âm"),
  ),

  description: z
    .string()
    .max(1000, "Mô tả tối đa 1000 ký tự")
    .nullish()
    .transform((val) => val?.trim() ?? undefined),
});

export type RoomValidationValues = z.infer<typeof roomSchema>;
