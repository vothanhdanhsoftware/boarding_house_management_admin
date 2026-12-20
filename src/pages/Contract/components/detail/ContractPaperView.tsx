// src/pages/admin/contracts/components/ContractPaperView.tsx
import React from "react";
import { Divider } from "antd";
import dayjs from "dayjs";
import { formatCurrency } from "../../../utils/helper";
import { getFullUrl } from "../../../utils/helper";
import { RULES, TERMINATION_RULES } from "../../../utils/ruleContract";
import type { Contract } from "../../../types/contract";

interface ContractPaperViewProps {
  contract: Contract;
}

const ContractPaperView: React.FC<ContractPaperViewProps> = ({ contract }) => {
  return (
    <div className="max-w-[850px] mx-auto bg-white border border-gray-200 rounded-3xl p-6 sm:p-12 text-[14px] leading-relaxed text-[#1a1a1a] shadow-md overflow-x-auto my-4 contract-paper-container print-only-block">
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <div style={{ fontWeight: 700, fontSize: 15, letterSpacing: 1 }}>
          CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
        </div>
        <div style={{ fontWeight: 600, fontSize: 13 }}>
          Độc lập - Tự do - Hạnh Phúc
        </div>
        <div style={{ marginTop: 4, letterSpacing: 4, fontSize: 13 }}>
          --- o0o ---
        </div>
        <div style={{ marginTop: 24, fontWeight: 800, fontSize: 22, letterSpacing: 1, textTransform: "uppercase", color: "#0f2240" }}>
          Hợp Đồng Thuê Trọ
        </div>
        <div style={{ marginTop: 8, color: "#555" }}>
          Hôm nay, ngày <strong>{dayjs(contract.createdAt).format("DD/MM/YYYY")}</strong>
        </div>
        <div style={{ color: "#888", fontSize: 12, marginTop: 4 }}>
          Số hợp đồng: <strong className="font-mono text-indigo-600">{contract.contractNumber}</strong>
        </div>
      </div>

      <Divider style={{ borderColor: "#bbb", margin: "16px 0" }} />

      {/* Bên A */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontWeight: 700, textTransform: "uppercase", marginBottom: 6, color: "#0f2240" }}>
          Bên A (Bên Cho Thuê):
        </div>
        <div>- Ông/Bà: <strong>{import.meta.env.VITE_LANDLORD_NAME || "Chủ nhà trọ"}</strong></div>
        <div>- CCCD: <strong>{import.meta.env.VITE_LANDLORD_CCCD || "Chưa cập nhật"}</strong></div>
        <div>- Điện thoại: <strong>{import.meta.env.VITE_LANDLORD_PHONE || "Chưa cập nhật"}</strong></div>
      </div>

      {/* Bên B */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontWeight: 700, textTransform: "uppercase", marginBottom: 6, color: "#0f2240" }}>
          Bên B (Bên Thuê):
        </div>
        <div>- Ông/Bà: <strong>{contract.tenant?.fullName}</strong></div>
        <div>- Điện thoại: <strong>{contract.tenant?.phone}</strong></div>
        <div>- CCCD: <strong>{contract.tenant?.idNumber || "Chưa có"}</strong></div>
        <div>- Thường trú: <strong>{contract.tenant?.permanentAddress || contract.tenant?.address || "Chưa có"}</strong></div>
      </div>

      <div style={{ marginBottom: 20, fontStyle: "italic", color: "#444" }}>
        Hợp đồng được lập ra được sự đồng ý của cả hai bên với các điều khoản sau:
      </div>

      <Divider style={{ borderColor: "#eee", margin: "12px 0" }} />

      {/* Các Điều khoản */}
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontWeight: 700, textTransform: "uppercase", fontSize: 13, marginBottom: 8, color: "#0f2240", borderLeft: "3px solid #c9a84c", paddingLeft: 10 }}>
          Điều 1: Thông Tin Thuê Và Mục Đích Thuê
        </div>
        <div style={{ paddingLeft: 10 }}>
          <p>- Bên A đồng ý cho Bên B thuê <strong>Phòng {contract.room?.roomCode}</strong> tại nhà trọ.</p>
          <p>- Mục đích thuê: Để ở đúng theo quy định pháp luật Việt Nam.</p>
          <p>- Tài sản bàn giao: Toàn bộ trang thiết bị cơ bản đi kèm phòng.</p>
        </div>
      </div>

      <div style={{ marginBottom: 18 }}>
        <div style={{ fontWeight: 700, textTransform: "uppercase", fontSize: 13, marginBottom: 8, color: "#0f2240", borderLeft: "3px solid #c9a84c", paddingLeft: 10 }}>
          Điều 2: Thời Hạn Hợp Đồng
        </div>
        <div style={{ paddingLeft: 10 }}>
          <p>- Từ ngày <strong>{dayjs(contract.startDate).format("DD/MM/YYYY")}</strong> đến ngày <strong>{dayjs(contract.endDate).format("DD/MM/YYYY")}</strong>.</p>
          <p>- Tự động gia hạn {contract.durationMonths} tháng nếu không có thông báo trước 30 ngày.</p>
        </div>
      </div>

      <div style={{ marginBottom: 18 }}>
        <div style={{ fontWeight: 700, textTransform: "uppercase", fontSize: 13, marginBottom: 8, color: "#0f2240", borderLeft: "3px solid #c9a84c", paddingLeft: 10 }}>
          Điều 3: Tiền Đặt Cọc
        </div>
        <div style={{ paddingLeft: 10 }}>
          <p>- Số tiền cọc: <strong>{formatCurrency(contract.depositAmount)}</strong></p>
          <p>- Không dùng thay tiền thuê hàng tháng.</p>
          <p>- Hoàn cọc khi hết hạn, thanh toán đầy đủ và báo trước 30 ngày.</p>
        </div>
      </div>

      {/* Bảng giá */}
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontWeight: 700, textTransform: "uppercase", fontSize: 13, marginBottom: 8, color: "#0f2240", borderLeft: "3px solid #c9a84c", paddingLeft: 10 }}>
          Điều 4: Đơn Giá Cho Thuê
        </div>
        <div style={{ paddingLeft: 10 }}>
          <p className="mb-2">- Các khoản phí áp dụng:</p>
          <div className="overflow-x-auto border border-gray-200 rounded-xl">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-gray-50 border-b">
                  <th className="p-3 text-left font-bold">Khoản mục</th>
                  <th className="p-3 text-right font-bold">Đơn giá</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="p-3">Tiền thuê phòng</td>
                  <td className="p-3 text-right font-bold">{formatCurrency(contract.monthlyRent)}/tháng</td>
                </tr>
                {contract.contractServices?.map((cs) => (
                  <tr key={cs.id}>
                    <td className="p-3">Tiền {cs.serviceName.toLowerCase()}</td>
                    <td className="p-3 text-right font-bold">{formatCurrency(cs.unitPrice)}/{cs.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Các điều còn lại */}
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontWeight: 700, textTransform: "uppercase", fontSize: 13, marginBottom: 8, color: "#0f2240", borderLeft: "3px solid #c9a84c", paddingLeft: 10 }}>
          Điều 5: Phương Thức Thanh Toán
        </div>
        <div style={{ paddingLeft: 10 }}>
          <p>- Thu vào ngày <strong>{contract.paymentDueDay}</strong> hàng tháng.</p>
          <p>- Hình thức: Tiền mặt hoặc chuyển khoản.</p>
        </div>
      </div>

      {/* Quy định và Chấm dứt */}
      <div style={{ marginBottom: 18 }}>
        <div style={{ fontWeight: 700, textTransform: "uppercase", fontSize: 13, marginBottom: 8, color: "#0f2240", borderLeft: "3px solid #c9a84c", paddingLeft: 10 }}>
          Điều 6: Quy Định Với Bên Thuê
        </div>
        <div style={{ paddingLeft: 10 }}>
          <ol style={{ paddingLeft: 16 }}>
            {RULES.map((rule, i) => <li key={i} style={{ marginBottom: 4 }}>{rule}</li>)}
          </ol>
        </div>
      </div>

      <div style={{ marginBottom: 18 }}>
        <div style={{ fontWeight: 700, textTransform: "uppercase", fontSize: 13, marginBottom: 8, color: "#0f2240", borderLeft: "3px solid #c9a84c", paddingLeft: 10 }}>
          Điều 7: Chấm Dứt Hợp Đồng
        </div>
        <div style={{ paddingLeft: 10 }}>
          <ol style={{ paddingLeft: 16 }}>
            {TERMINATION_RULES.map((rule, i) => <li key={i} style={{ marginBottom: 4 }}>{rule}</li>)}
          </ol>
        </div>
      </div>

      {/* Chữ ký */}
      <Divider style={{ borderColor: "#bbb", margin: "24px 0 32px" }} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-12 text-center pt-4">
        <div>
          <div className="font-bold mb-1">Bên Cho Thuê Ký Tên</div>
          <div className="text-xs text-gray-400 mb-12">(Ký, ghi rõ họ tên)</div>
          <div className="font-bold text-[#0f2240]">{import.meta.env.VITE_LANDLORD_NAME || "Chủ nhà trọ"}</div>
        </div>

        <div>
          <div className="font-bold mb-1">Bên Thuê Ký Tên</div>
          <div className="text-xs text-gray-400 mb-4">(Ký, ghi rõ họ tên)</div>
          {contract.tenantSignatureUrl ? (
            <img src={getFullUrl(contract.tenantSignatureUrl)} alt="Chữ ký" className="h-20 mx-auto border p-2 bg-gray-50" />
          ) : (
            <div className="h-20 flex items-center justify-center text-gray-400 italic">(Chưa ký)</div>
          )}
          <div className="font-bold text-[#0f2240] mt-2">{contract.tenant?.fullName}</div>
        </div>
      </div>
    </div>
  );
};

export default ContractPaperView;