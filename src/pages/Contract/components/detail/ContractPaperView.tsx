import React from "react";
import { Divider } from "antd";
import dayjs from "dayjs";
import type { Contract } from "../../../../types/contract";
import type { ServiceUnit } from "../../../../types/service";
import { formatCurrency, getFullUrl } from "../../../../utils/helper";
import { RULES, TERMINATION_RULES } from "../../../../utils/ruleContract";
import { useLandlordInfo } from "../../../../hooks/useSystemSettings";
import { SERVICE_UNIT_CONFIG } from "../../../Service/constants";

interface ContractPaperViewProps {
  contract: Contract;
}

const formatServiceUnit = (unit: string) =>
  (SERVICE_UNIT_CONFIG[unit as ServiceUnit]?.label || unit).toLowerCase();

const Article: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <div className="mb-[18px]">
    <div className="mb-2 border-l-[3px] border-[#c9a84c] pl-2.5 text-[13px] font-bold uppercase text-[#0f2240]">
      {title}
    </div>
    <div className="pl-2.5">{children}</div>
  </div>
);

export const ContractPaperView: React.FC<ContractPaperViewProps> = ({
  contract,
}) => {
  const landlord = useLandlordInfo();
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-8 md:p-12 text-[14px] leading-relaxed text-[#1a1a1a] overflow-x-auto contract-paper-container print-only-block">
      {/* Header */}
      <div className="mb-7 text-center">
        <div className="text-[15px] font-bold tracking-[1px]">
          CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
        </div>
        <div className="text-[13px] font-semibold">
          Độc lập - Tự do - Hạnh Phúc
        </div>
        <div className="mt-1 text-[13px] tracking-[4px]">--- o0o ---</div>
        <div className="mt-6 text-[22px] font-extrabold uppercase tracking-[1px] text-[#0f2240]">
          Hợp Đồng Thuê Trọ
        </div>
        <div className="mt-2 text-[#555]">
          Hôm nay, ngày{" "}
          <strong>{dayjs(contract.createdAt).format("DD/MM/YYYY")}</strong>
        </div>
        <div className="mt-1 text-xs text-[#888]">
          Số hợp đồng:{" "}
          <strong className="font-mono text-indigo-600">
            {contract.contractNumber}
          </strong>
        </div>
      </div>

      <Divider className="!my-4 !border-[#bbb]" />

      {/* Bên A */}
      <div className="mb-4">
        <div className="mb-1.5 font-bold uppercase text-[#0f2240]">
          Bên A (Bên Cho Thuê):
        </div>
        <div>
          - Ông/Bà:{" "}
          <strong>
            {landlord.name || "Chủ nhà trọ"}
          </strong>
        </div>
        <div>
          - CCCD:{" "}
          <strong>
            {landlord.idNumber || "Chưa cập nhật"}
          </strong>
        </div>
        <div>
          - Điện thoại:{" "}
          <strong>
            {landlord.phone || "Chưa cập nhật"}
          </strong>
        </div>
      </div>

      {/* Bên B */}
      <div className="mb-5">
        <div className="mb-1.5 font-bold uppercase text-[#0f2240]">
          Bên B (Bên Thuê):
        </div>
        <div>
          - Ông/Bà: <strong>{contract.tenant?.fullName}</strong>
        </div>
        <div>
          - Điện thoại: <strong>{contract.tenant?.phone}</strong>
        </div>
        <div>
          - CCCD: <strong>{contract.tenant?.idNumber || "Chưa có"}</strong>
        </div>
        <div>
          - Thường trú:{" "}
          <strong>
            {contract.tenant?.permanentAddress ||
              contract.tenant?.address ||
              "Chưa có"}
          </strong>
        </div>
      </div>

      <div className="mb-5 italic text-[#444]">
        Hợp đồng được lập ra được sự đồng ý của cả hai bên với các điều khoản
        sau:
      </div>

      <Divider className="!my-3 !border-[#eee]" />

      <Article title="Điều 1: Thông Tin Thuê Và Mục Đích Thuê">
        <p>
          - Bên A đồng ý cho Bên B thuê{" "}
          <strong>Phòng {contract.room?.roomCode}</strong> tại nhà trọ.
        </p>
        <p>- Mục đích thuê: Để ở đúng theo quy định pháp luật Việt Nam.</p>
        <p>- Tài sản bàn giao: Toàn bộ trang thiết bị cơ bản đi kèm phòng.</p>
      </Article>

      <Article title="Điều 2: Thời Hạn Hợp Đồng">
        <p>
          - Từ ngày{" "}
          <strong>{dayjs(contract.startDate).format("DD/MM/YYYY")}</strong> đến
          ngày <strong>{dayjs(contract.endDate).format("DD/MM/YYYY")}</strong>.
        </p>
        <p>
          - Tự động gia hạn {contract.durationMonths} tháng nếu không có thông
          báo trước 30 ngày.
        </p>
      </Article>

      <Article title="Điều 3: Tiền Đặt Cọc">
        <p>
          - Số tiền cọc:{" "}
          <strong>{formatCurrency(contract.depositAmount)}</strong>
        </p>
        <p>- Không dùng thay tiền thuê hàng tháng.</p>
        <p>- Hoàn cọc khi hết hạn, thanh toán đầy đủ và báo trước 30 ngày.</p>
      </Article>

      <Article title="Điều 4: Đơn Giá Cho Thuê">
        <p className="mb-2">- Các khoản phí áp dụng:</p>
        <div className="overflow-x-auto border border-gray-200 rounded-lg">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="p-3 text-left font-bold text-[#0f2240]">
                  Khoản mục
                </th>
                <th className="p-3 text-right font-bold text-[#0f2240]">
                  Đơn giá
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr className="bg-white">
                <td className="p-3">Tiền thuê phòng</td>
                <td className="p-3 text-right font-bold text-[#0f2240]">
                  {formatCurrency(contract.monthlyRent)}/tháng
                </td>
              </tr>
              {contract.contractServices?.map((cs, index) => (
                <tr
                  key={cs.id}
                  className={index % 2 === 0 ? "bg-gray-50/50" : "bg-white"}
                >
                  <td className="p-3">Tiền {cs.serviceName.toLowerCase()}</td>
                  <td className="p-3 text-right font-bold text-[#0f2240]">
                    {formatCurrency(cs.unitPrice)}/{formatServiceUnit(cs.unit)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Article>

      <Article title="Điều 5: Phương Thức Thanh Toán">
        <p>
          - Thu vào ngày <strong>{contract.paymentDueDay}</strong> hàng tháng.
        </p>
        <p>- Hình thức: Tiền mặt hoặc chuyển khoản.</p>
      </Article>

      <Article title="Điều 6: Quy Định Với Bên Thuê">
        <ol className="pl-5">
          {RULES.map((rule, i) => (
            <li key={i} className="mb-1.5">
              {rule}
            </li>
          ))}
        </ol>
      </Article>

      <Article title="Điều 7: Chấm Dứt Hợp Đồng">
        <ol className="pl-5">
          {TERMINATION_RULES.map((rule, i) => (
            <li key={i} className="mb-1.5">
              {rule}
            </li>
          ))}
        </ol>
      </Article>

      <Divider className="!mt-6 !mb-8 !border-[#bbb]" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-12 text-center pt-4">
        <div className="flex flex-col items-center">
          <div className="font-bold mb-1">Bên Cho Thuê Ký Tên</div>
          <div className="text-xs text-gray-400 mb-12">(Ký, ghi rõ họ tên)</div>
          <div className="font-bold text-[#0f2240] mt-auto">
            {landlord.name || "Chủ nhà trọ"}
          </div>
        </div>

        <div className="flex flex-col items-center">
          <div className="font-bold mb-1">Bên Thuê Ký Tên</div>
          <div className="text-xs text-gray-400 mb-4">(Ký, ghi rõ họ tên)</div>
          {contract.tenantSignatureUrl ? (
            <img
              src={getFullUrl(contract.tenantSignatureUrl)}
              alt="Chữ ký"
              className="h-20 mx-auto my-2 border border-gray-200 rounded p-2 bg-gray-50 object-contain"
            />
          ) : (
            <div className="h-20 flex items-center justify-center text-gray-400 italic">
              (Chưa ký)
            </div>
          )}
          <div className="font-bold text-[#0f2240] mt-auto">
            {contract.tenant?.fullName}
          </div>
        </div>
      </div>
    </div>
  );
};
