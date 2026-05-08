// src/components/contract/ContractPreviewStep.tsx
import React from "react";
import { Card, Divider } from "antd";
import SignaturePad from "./SignaturePad";
import type { Room } from "../../types/room";
import type { Tenant } from "../../types/tenant";
import type { Service } from "../../types/service";

interface Props {
  tenant: Tenant;
  room: Room;
  services: Service[];
  signatureImage: string | null;
  onSignatureSave: (dataUrl: string) => void;
}

const ContractPreviewStep: React.FC<Props> = ({
  tenant,
  room,
  services,
  signatureImage,
  onSignatureSave,
}) => {
  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-semibold">Bước 3: Xem Hợp Đồng & Ký Tên</h2>

      <Card className="shadow">
        <h3 className="text-2xl font-bold text-center mb-8">
          HỢP ĐỒNG THUÊ PHÒNG
        </h3>

        <div className="grid md:grid-cols-2 gap-10">
          <div>
            <h4 className="font-semibold text-lg mb-4">Thông tin bên thuê</h4>
            <p>
              <strong>Họ tên:</strong> {tenant.fullName}
            </p>
            <p>
              <strong>SĐT:</strong> {tenant.phone}
            </p>
            <p>
              <strong>CCCD:</strong> {tenant.idNumber}
            </p>
            <p>
              <strong>Địa chỉ:</strong> {tenant.address}
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-4">Thông tin phòng thuê</h4>
            <p>
              <strong>Phòng:</strong> {room.roomCode}
            </p>
            <p>
              <strong>Giá thuê:</strong> {room.price.toLocaleString("vi-VN")}{" "}
              ₫/tháng
            </p>
          </div>
        </div>

        {services.length > 0 && (
          <>
            <Divider />
            <h4 className="font-semibold text-lg mb-3">Dịch vụ kèm theo</h4>
            <div className="flex flex-wrap gap-3">
              {services.map((s) => (
                <span
                  key={s.id}
                  className="px-5 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-medium"
                >
                  {s.name} • {s.unitPrice.toLocaleString("vi-VN")}₫
                </span>
              ))}
            </div>
          </>
        )}
      </Card>

      <Card title="Chữ ký điện tử" className="shadow">
        <SignaturePad onSave={onSignatureSave} />
        {signatureImage && (
          <div className="mt-6">
            <p className="font-medium mb-2">Chữ ký đã lưu:</p>
            <img
              src={signatureImage}
              alt="Chữ ký"
              className="border border-gray-300 rounded-xl max-w-full"
            />
          </div>
        )}
      </Card>
    </div>
  );
};

export default ContractPreviewStep;
