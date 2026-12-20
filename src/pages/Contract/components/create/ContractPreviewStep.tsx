// src/components/contract/ContractPreviewStep.tsx
import React, { useRef } from "react";
import { Button, Divider } from "antd";
import { CheckCircleOutlined } from "@ant-design/icons";
import SignaturePad from "./SignaturePad";
import type { Room } from "../../../types/room";
import type { Tenant } from "../../../types/tenant";
import type { Service } from "../../../types/service";
import { formatCurrency, getFullUrl } from "../../../utils/helper";
import { RULES, TERMINATION_RULES } from "../../../utils/ruleContract";

interface Props {
  tenant: Tenant;
  room: Room;
  services: Service[];
  signatureImage: string | null;
  onSignatureSave: (dataUrl: string) => void;
  onBack: () => void;
  onSubmit?: () => void;
  landlord?: {
    name: string;
    cccd: string;
    phone: string;
  };
  contractDate?: string; // "24/03/2025"
  startDate?: string; // "25/03/2025"
  endDate?: string; // "25/09/2025"
  deposit?: number;
  contractNo?: string; // "HD-EK2-12-2025"
  paymentDueDay?: number;
}

const DEFAULT_LANDLORD = {
  name: import.meta.env.VITE_LANDLORD_NAME || "",
  cccd: import.meta.env.VITE_LANDLORD_CCCD || "",
  phone: import.meta.env.VITE_LANDLORD_PHONE || "",
};

const ContractPreviewStep: React.FC<Props> = ({
  tenant,
  room,
  services,
  signatureImage,
  onSignatureSave,
  onBack,
  onSubmit,
  landlord: landlordProp,
  contractDate,
  startDate,
  endDate,
  deposit,
  contractNo,
  paymentDueDay,
}) => {
  const printRef = useRef<HTMLDivElement>(null);

  const displayLandlord = {
    name: landlordProp?.name || DEFAULT_LANDLORD.name,
    cccd: landlordProp?.cccd || DEFAULT_LANDLORD.cccd,
    phone: landlordProp?.phone || DEFAULT_LANDLORD.phone,
  };

  const today = new Date();
  const displayDate =
    contractDate ||
    `${String(today.getDate()).padStart(2, "0")}/${String(today.getMonth() + 1).padStart(2, "0")}/${today.getFullYear()}`;

  // Dịch vụ: tách điện riêng (đơn giá/kWh), còn lại fixed/tháng
  const electricService = services.find((s) =>
    s.name.toLowerCase().includes("điện"),
  );
  const otherServices = services.filter(
    (s) => !s.name.toLowerCase().includes("điện"),
  );

  const priceRows = [
    { label: "Tiền thuê", value: formatCurrency(room.price) + "/tháng" },
    {
      label: "Tiền điện",
      value: electricService
        ? `${formatCurrency(electricService.unitPrice)}/kWh`
        : "Theo chỉ số",
    },
    ...otherServices.map((s) => ({
      label: `Tiền ${s.name.toLowerCase()}`,
      value: `${formatCurrency(s.unitPrice)}/tháng`,
    })),
  ];

  return (
    <div style={{ fontFamily: "'Be Vietnam Pro', sans-serif" }}>
      {/* Action bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>
          Bước 3: Xem Hợp Đồng & Ký Tên
        </h2>
      </div>

      {/* ===== CONTRACT PAPER ===== */}
      <div
        ref={printRef}
        className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-8 md:p-12 text-[13px] sm:text-[14px] leading-relaxed text-[#1a1a1a] shadow-lg shadow-gray-100 overflow-x-auto"
      >
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 14, letterSpacing: 1 }}>
            CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
          </div>
          <div style={{ fontWeight: 600, fontSize: 13 }}>
            Độc lập - Tự do - Hạnh Phúc
          </div>
          <div style={{ marginTop: 4, letterSpacing: 4, fontSize: 13 }}>
            --- o0o ---
          </div>
          <div
            style={{
              marginTop: 20,
              fontWeight: 800,
              fontSize: 20,
              letterSpacing: 1,
              textTransform: "uppercase",
            }}
          >
            Hợp Đồng Thuê Trọ
          </div>
          <div style={{ marginTop: 6, color: "#555" }}>
            Hôm nay, ngày <strong>{displayDate}</strong>
          </div>
          <div style={{ color: "#888", fontSize: 12 }}>
            Số hợp đồng:{" "}
            {contractNo || (
              <span style={{ fontStyle: "italic" }}>[Chờ khởi tạo]</span>
            )}
          </div>
        </div>

        <Divider style={{ borderColor: "#bbb", margin: "16px 0" }} />

        {/* Bên A */}
        <div style={{ marginBottom: 14 }}>
          <div
            style={{
              fontWeight: 700,
              textTransform: "uppercase",
              marginBottom: 6,
            }}
          >
            Bên A (Bên Cho Thuê):
          </div>
          <div>
            - Ông/Bà: <strong>{displayLandlord?.name}</strong>
          </div>
          <div>
            - CCCD: <strong>{displayLandlord?.cccd}</strong>
          </div>
          <div>
            - Điện thoại: <strong>{displayLandlord?.phone}</strong>
          </div>
        </div>

        {/* Bên B */}
        <div style={{ marginBottom: 20 }}>
          <div
            style={{
              fontWeight: 700,
              textTransform: "uppercase",
              marginBottom: 6,
            }}
          >
            Bên B (Bên Thuê):
          </div>
          <div>
            - Ông/Bà: <strong>{tenant?.fullName}</strong>
          </div>
          <div>
            - Điện thoại: <strong>{tenant?.phone}</strong>
          </div>
          <div>
            - CCCD: <strong>{tenant?.idNumber}</strong>
          </div>
          <div>
            - Thường trú: <strong>{tenant?.address}</strong>
          </div>
        </div>

        <div style={{ marginBottom: 20, fontStyle: "italic", color: "#444" }}>
          Hợp đồng được lập ra được sự đồng ý của cả hai bên với các điều khoản
          sau:
        </div>

        <Divider style={{ borderColor: "#eee", margin: "12px 0" }} />

        {/* ĐIỀU 1 */}
        <Article title="Điều 1: Thông Tin Thuê Và Mục Đích Thuê">
          <p>
            - Bên A đồng ý cho Bên B thuê{" "}
            <strong>Phòng {room?.roomCode}</strong>
          </p>
          <p>- Mục đích thuê: Để ở đúng theo quy định pháp luật Việt Nam</p>
          <p>- Tài sản bàn giao cho Bên B như clip đính kèm.</p>
        </Article>

        {/* ĐIỀU 2 */}
        <Article title="Điều 2: Thời Hạn Hợp Đồng">
          {startDate && endDate ? (
            <>
              <p>
                - Được tính từ ngày <strong>{startDate}</strong> đến ngày{" "}
                <strong>{endDate}</strong>
              </p>
            </>
          ) : (
            <p>- Thời hạn hợp đồng theo thỏa thuận hai bên.</p>
          )}
          <p>
            - Trước thời hạn kết thúc hợp đồng 30 ngày nếu 2 bên không có thỏa
            thuận khác, hợp đồng sẽ tiếp tục gia hạn thêm 06 tháng.
          </p>
        </Article>

        {/* ĐIỀU 3 */}
        <Article title="Điều 3: Tiền Đặt Cọc">
          <p>
            - Tổng tiền Bên B đặt cọc cho Bên A là:{" "}
            <strong>{formatCurrency(deposit || 0)}</strong>
          </p>
          <p>- Tiền đặt cọc không được dùng làm thay thế tiền thuê.</p>
          <p>
            - Điều kiện hoàn cọc cho Bên B là: hết thời hạn hợp đồng và phải báo
            trước 30 ngày.
          </p>
        </Article>

        {/* ĐIỀU 4 - Bảng giá */}
        <Article title="Điều 4: Đơn Giá Cho Thuê">
          <p className="mb-3">
            - Sau đây là bảng giá thuê và dịch vụ áp dụng cho Bên B:
          </p>
          <div className="overflow-x-auto mb-3 border border-gray-200 rounded-xl">
            <table className="w-full border-collapse text-xs sm:text-sm">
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
                {priceRows.map((row, i) => (
                  <tr
                    key={i}
                    className={i % 2 === 0 ? "bg-white" : "bg-gray-50/50"}
                  >
                    <td className="p-3 text-gray-700">{row.label}</td>
                    <td className="p-3 text-right font-bold text-[#0f2240]">
                      {row.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="italic text-xs text-gray-500">
            * Lưu ý: Phí điện nước trên đã bao gồm khấu hao đường dây điện và
            đường ống nước sử dụng.
          </p>
        </Article>

        {/* ĐIỀU 5 */}
        <Article title="Điều 5: Phương Thức Thanh Toán">
          <p>
            - Tiền thuê thu mỗi tháng một lần vào ngày{" "}
            <strong>{paymentDueDay || 5}</strong> hàng tháng.
          </p>
          <p>- Hình thức thu: Bằng tiền mặt trực tiếp hoặc chuyển khoản.</p>
        </Article>

        {/* ĐIỀU 6 */}
        <Article title="Điều 6: Quy Định Với Bên Thuê">
          <ol style={{ paddingLeft: 20 }}>
            {RULES.map((rule, i) => (
              <li key={i} style={{ marginBottom: 6 }}>
                {rule}
              </li>
            ))}
          </ol>
        </Article>

        {/* ĐIỀU 7 */}
        <Article title="Điều 7: Chấm Dứt Hợp Đồng">
          <ol style={{ paddingLeft: 20 }}>
            {TERMINATION_RULES.map((rule, i) => (
              <li key={i} style={{ marginBottom: 6 }}>
                {rule}
              </li>
            ))}
          </ol>
        </Article>

        {/* ĐIỀU 8 */}
        <Article title="Điều 8: Thỏa Thuận Khác">
          <p style={{ color: "#888", fontStyle: "italic" }}>
            (Các thỏa thuận bổ sung nếu có sẽ được ghi nhận tại đây)
          </p>
        </Article>

        {/* ĐIỀU 9 */}
        <Article title="Điều 9: Điều Khoản Chung">
          <p>- Hợp đồng này sẽ có hiệu lực ngay tại thời điểm ký hợp đồng.</p>
          <p>
            - Tại thời điểm xác nhận, bên thuê có đầy đủ nhận thức và hiểu rõ
            hành vi của mình.
          </p>
        </Article>

        <Divider style={{ borderColor: "#bbb", margin: "24px 0 32px" }} />

        {/* Signature row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-12 text-center pt-4">
          {/* Bên A */}
          <div className="flex flex-col items-center">
            <div className="font-bold text-base mb-1">Bên Cho Thuê Ký Tên</div>
            <div className="text-xs text-gray-400 mb-12">
              (Ký, ghi rõ họ tên)
            </div>
            <div className="font-bold text-[#0f2240] mt-auto">
              {displayLandlord?.name}
            </div>
          </div>

          {/* Bên B */}
          <div className="flex flex-col items-center">
            <div className="font-bold text-base mb-1">Bên Thuê Ký Tên</div>
            <div className="text-xs text-gray-400 mb-4">
              (Ký, ghi rõ họ tên)
            </div>
            {signatureImage ? (
              <img
                src={getFullUrl(signatureImage)}
                alt="Chữ ký bên thuê"
                className="h-16 max-w-full object-contain mx-auto my-2 border border-gray-100 rounded-lg p-1 bg-gray-50/50"
              />
            ) : (
              <div className="h-16" />
            )}
            <div className="font-bold text-[#0f2240] mt-auto">
              {tenant?.fullName}
            </div>
          </div>
        </div>
      </div>

      {/* ===== SIGNATURE PAD (ngoài contract paper) ===== */}
      <div className="mt-6 bg-white border border-gray-200 rounded-2xl p-4 sm:p-8 shadow-sm">
        <div className="font-bold text-lg text-[#0f2240] mb-1">
          Chữ Ký Điện Tử — Bên Thuê
        </div>
        <div className="text-sm text-gray-500 mb-4">
          Ký tên vào ô bên dưới để xác nhận hợp đồng
        </div>

        <SignaturePad onSave={onSignatureSave} />

        {signatureImage && (
          <div className="mt-4 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-3 p-3 sm:p-4 bg-green-50 border border-green-200 rounded-xl text-center sm:text-left">
            <CheckCircleOutlined className="text-green-500 text-xl shrink-0" />
            <span className="text-green-700 font-semibold text-sm">
              Đã lưu chữ ký thành công
            </span>
            <img
              src={getFullUrl(signatureImage)}
              alt="Chữ ký"
              className="h-14 sm:h-16 ml-0 sm:ml-4 border border-gray-200 rounded-lg bg-white object-contain p-1 shadow-sm"
            />
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mt-6">
        <Button
          size="large"
          onClick={onBack}
          className="rounded-xl font-medium w-full sm:w-auto"
        >
          ← Quay lại
        </Button>
        <Button
          type="primary"
          size="large"
          disabled={!signatureImage}
          onClick={onSubmit}
          className="rounded-xl font-bold px-8 w-full sm:w-auto shadow-lg shadow-indigo-100"
          style={{
            background: signatureImage ? "#0f2240" : undefined,
            borderColor: signatureImage ? "#0f2240" : undefined,
          }}
        >
          Hoàn tất & Lưu hợp đồng
        </Button>
      </div>
    </div>
  );
};

// Helper component
const Article: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <div style={{ marginBottom: 18 }}>
    <div
      style={{
        fontWeight: 700,
        textTransform: "uppercase",
        fontSize: 13,
        marginBottom: 8,
        color: "#0f2240",
        borderLeft: "3px solid #c9a84c",
        paddingLeft: 10,
      }}
    >
      {title}
    </div>
    <div style={{ paddingLeft: 10 }}>{children}</div>
  </div>
);

export default ContractPreviewStep;
