// src/components/contract/ContractPreviewStep.tsx
import React, { useRef } from "react";
import { Button, Divider } from "antd";
import { CheckCircleOutlined } from "@ant-design/icons";
import SignaturePad from "./SignaturePad";
import type { Room } from "../../types/room";
import type { Tenant } from "../../types/tenant";
import type { Service } from "../../types/service";
import { formatCurrency, getFullUrl } from "../../utils/helper";
import { RULES, TERMINATION_RULES } from "../../utils/ruleContract";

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
        style={{
          background: "#fff",
          border: "1px solid #d9d9d9",
          borderRadius: 8,
          padding: "40px 48px",
          fontSize: 13.5,
          lineHeight: 1.85,
          color: "#1a1a1a",
          boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
        }}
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
          <p style={{ marginBottom: 10 }}>
            - Sau đây là bảng giá thuê và dịch vụ áp dụng cho Bên B:
          </p>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: 13,
              marginBottom: 10,
            }}
          >
            <thead>
              <tr style={{ background: "#f5f5f5" }}>
                <th
                  style={{
                    border: "1px solid #d0d0d0",
                    padding: "7px 12px",
                    textAlign: "left",
                    fontWeight: 700,
                  }}
                >
                  Khoản mục
                </th>
                <th
                  style={{
                    border: "1px solid #d0d0d0",
                    padding: "7px 12px",
                    textAlign: "right",
                    fontWeight: 700,
                  }}
                >
                  Đơn giá
                </th>
              </tr>
            </thead>
            <tbody>
              {priceRows.map((row, i) => (
                <tr
                  key={i}
                  style={{ background: i % 2 === 0 ? "#fff" : "#fafafa" }}
                >
                  <td
                    style={{ border: "1px solid #d0d0d0", padding: "6px 12px" }}
                  >
                    {row.label}
                  </td>
                  <td
                    style={{
                      border: "1px solid #d0d0d0",
                      padding: "6px 12px",
                      textAlign: "right",
                      fontWeight: 600,
                    }}
                  >
                    {row.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p style={{ fontStyle: "italic", fontSize: 12, color: "#666" }}>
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
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 40,
            textAlign: "center",
          }}
        >
          {/* Bên A */}
          <div>
            <div style={{ fontWeight: 700, marginBottom: 4 }}>
              Bên Cho Thuê Ký Tên
            </div>
            <div style={{ fontSize: 12, color: "#888", marginBottom: 60 }}>
              (Ký, ghi rõ họ tên)
            </div>
            <div style={{ fontWeight: 700 }}>{displayLandlord?.name}</div>
          </div>

          {/* Bên B */}
          <div>
            <div style={{ fontWeight: 700, marginBottom: 4 }}>
              Bên Thuê Ký Tên
            </div>
            <div style={{ fontSize: 12, color: "#888", marginBottom: 8 }}>
              (Ký, ghi rõ họ tên)
            </div>
            {signatureImage ? (
              <img
                src={getFullUrl(signatureImage)}
                alt="Chữ ký bên thuê"
                style={{
                  height: 60,
                  maxWidth: "100%",
                  objectFit: "contain",
                  marginBottom: 8,
                  marginLeft: 120,
                }}
              />
            ) : (
              <div style={{ height: 60 }} />
            )}
            <div style={{ fontWeight: 700 }}>{tenant?.fullName}</div>
          </div>
        </div>
      </div>

      {/* ===== SIGNATURE PAD (ngoài contract paper) ===== */}
      <div
        style={{
          marginTop: 24,
          background: "#fff",
          border: "1px solid #d9d9d9",
          borderRadius: 8,
          padding: "24px 32px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
        }}
      >
        <div
          style={{
            fontWeight: 700,
            fontSize: 15,
            marginBottom: 4,
          }}
        >
          Chữ Ký Điện Tử — Bên Thuê
        </div>
        <div style={{ color: "#888", fontSize: 13, marginBottom: 16 }}>
          Ký tên vào ô bên dưới để xác nhận hợp đồng
        </div>

        <SignaturePad onSave={onSignatureSave} />

        {signatureImage && (
          <div
            style={{
              marginTop: 16,
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 16px",
              background: "#f6ffed",
              border: "1px solid #b7eb8f",
              borderRadius: 6,
            }}
          >
            <CheckCircleOutlined style={{ color: "#52c41a", fontSize: 16 }} />
            <span style={{ color: "#389e0d", fontWeight: 600, fontSize: 13 }}>
              Đã lưu chữ ký thành công
            </span>
            <img
              src={getFullUrl(signatureImage)}
              alt="Chữ ký"
              style={{
                height: 80,
                marginLeft: 12,
                border: "1px solid #d9d9d9",
                borderRadius: 4,
                background: "#fff",
              }}
            />
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: 24,
        }}
      >
        <Button size="large" onClick={onBack}>
          ← Quay lại
        </Button>
        <Button
          type="primary"
          size="large"
          disabled={!signatureImage}
          onClick={onSubmit}
          style={{
            background: signatureImage ? "#0f2240" : undefined,
            borderColor: signatureImage ? "#0f2240" : undefined,
            fontWeight: 600,
            paddingLeft: 32,
            paddingRight: 32,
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
