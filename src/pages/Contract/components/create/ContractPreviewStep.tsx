import React, { useRef } from "react";
import {
  Alert,
  Avatar,
  Button,
  Card,
  Divider,
  Flex,
  Space,
  Typography,
  theme,
} from "antd";
import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  CheckOutlined,
  EditOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import { SignaturePad } from "../shared";
import type { Room } from "../../../../types/room";
import type { Tenant } from "../../../../types/tenant";
import type { Service } from "../../../../types/service";
import { formatCurrency, getFullUrl } from "../../../../utils/helper";
import { RULES, TERMINATION_RULES } from "../../../../utils/ruleContract";

const { Title, Text } = Typography;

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

export const ContractPreviewStep: React.FC<Props> = ({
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
  const { token } = theme.useToken();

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
    <Flex vertical gap={16}>
      {/* Step header */}
      <Flex align="center" gap={12}>
        <Avatar
          shape="square"
          size={40}
          icon={<FileTextOutlined />}
          style={{
            backgroundColor: token.colorPrimaryBg,
            color: token.colorPrimary,
          }}
        />
        <div>
          <Title level={5} style={{ margin: 0 }}>
            Xem lại hợp đồng & ký tên
          </Title>
          <Text type="secondary">
            Kiểm tra nội dung hợp đồng trước khi ký xác nhận
          </Text>
        </div>
      </Flex>

      {/* ===== CONTRACT PAPER ===== */}
      <div
        ref={printRef}
        className="bg-white border border-gray-200 rounded-lg p-4 sm:p-8 md:p-12 text-[13px] sm:text-[14px] leading-relaxed text-[#1a1a1a] shadow-sm overflow-x-auto"
      >
        {/* Header */}
        <div className="mb-6 text-center">
          <div className="text-sm font-bold tracking-[1px]">
            CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
          </div>
          <div className="text-[13px] font-semibold">
            Độc lập - Tự do - Hạnh Phúc
          </div>
          <div className="mt-1 text-[13px] tracking-[4px]">--- o0o ---</div>
          <div className="mt-5 text-xl font-extrabold uppercase tracking-[1px]">
            Hợp Đồng Thuê Trọ
          </div>
          <div className="mt-1.5 text-[#555]">
            Hôm nay, ngày <strong>{displayDate}</strong>
          </div>
          <div className="text-xs text-[#888]">
            Số hợp đồng:{" "}
            {contractNo || <span className="italic">[Chờ khởi tạo]</span>}
          </div>
        </div>

        <Divider className="!my-4 !border-[#bbb]" />

        {/* Bên A */}
        <div className="mb-3.5">
          <div className="mb-1.5 font-bold uppercase">Bên A (Bên Cho Thuê):</div>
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
        <div className="mb-5">
          <div className="mb-1.5 font-bold uppercase">Bên B (Bên Thuê):</div>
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

        <div className="mb-5 italic text-[#444]">
          Hợp đồng được lập ra được sự đồng ý của cả hai bên với các điều khoản
          sau:
        </div>

        <Divider className="!my-3 !border-[#eee]" />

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
          <ol className="pl-5">
            {RULES.map((rule, i) => (
              <li key={i} className="mb-1.5">
                {rule}
              </li>
            ))}
          </ol>
        </Article>

        {/* ĐIỀU 7 */}
        <Article title="Điều 7: Chấm Dứt Hợp Đồng">
          <ol className="pl-5">
            {TERMINATION_RULES.map((rule, i) => (
              <li key={i} className="mb-1.5">
                {rule}
              </li>
            ))}
          </ol>
        </Article>

        {/* ĐIỀU 8 */}
        <Article title="Điều 8: Thỏa Thuận Khác">
          <p className="italic text-[#888]">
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

        <Divider className="!mt-6 !mb-8 !border-[#bbb]" />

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
      <Card
        size="small"
        title={
          <Space>
            <EditOutlined />
            Chữ ký điện tử — Bên thuê
          </Space>
        }
      >
        <Text type="secondary">
          Ký tên vào ô bên dưới để xác nhận hợp đồng
        </Text>

        <div className="mt-3">
          <SignaturePad onSave={onSignatureSave} />
        </div>

        {signatureImage && (
          <Alert
            className="mt-4"
            type="success"
            showIcon
            icon={<CheckCircleOutlined />}
            message={
              <Flex align="center" gap={12} wrap>
                <span>Đã lưu chữ ký thành công</span>
                <img
                  src={getFullUrl(signatureImage)}
                  alt="Chữ ký"
                  className="h-12 border border-gray-200 rounded bg-white object-contain p-1"
                />
              </Flex>
            }
          />
        )}
      </Card>

      {/* Action buttons */}
      <Flex justify="space-between" gap={12} wrap>
        <Button size="large" icon={<ArrowLeftOutlined />} onClick={onBack}>
          Quay lại
        </Button>
        <Button
          type="primary"
          size="large"
          icon={<CheckOutlined />}
          disabled={!signatureImage}
          onClick={onSubmit}
        >
          Hoàn tất & lưu hợp đồng
        </Button>
      </Flex>
    </Flex>
  );
};

// Helper component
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

