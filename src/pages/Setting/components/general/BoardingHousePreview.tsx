import React from "react";
import { Avatar, Card, Flex, Tag } from "antd";
import {
  EnvironmentOutlined,
  HomeOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import type {
  BoardingHouse,
  BoardingHouseFormValues,
} from "../../../../types/boardingHouse";
import { getFullUrl } from "../../../../utils/helper";
import { InfoRow } from "../common";

interface BoardingHousePreviewProps {
  values?: Partial<BoardingHouseFormValues>;
  saved?: BoardingHouse | null;
}

export const BoardingHousePreview: React.FC<BoardingHousePreviewProps> = ({
  values,
  saved,
}) => {
  const address = [values?.address, values?.ward, values?.district, values?.province]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(", ");

  return (
    <Card title="Xem trước hồ sơ">
      <Flex align="center" gap={14}>
        <Avatar
          shape="square"
          size={64}
          src={values?.avatarUrl ? getFullUrl(values.avatarUrl) : undefined}
          icon={<HomeOutlined />}
          className="!shrink-0 !rounded-xl border border-slate-200 !bg-slate-50 !text-slate-400"
        />
        <div className="min-w-0">
          <div className="truncate text-base font-bold text-slate-800">
            {values?.name?.trim() || "Chưa đặt tên nhà trọ"}
          </div>
          <Flex align="flex-start" gap={6} className="mt-1 text-xs text-slate-500">
            <EnvironmentOutlined className="mt-0.5 shrink-0" />
            <span className="line-clamp-2">
              {address || "Chưa có địa chỉ"}
            </span>
          </Flex>
        </div>
      </Flex>

      <div className="mt-3 divide-y divide-slate-100 border-t border-slate-100">
        <InfoRow label="Tổng số tầng">
          {values?.totalFloors ? `${values.totalFloors} tầng` : "—"}
        </InfoRow>
        <InfoRow label="Trạng thái">
          {saved ? (
            <Tag color={saved.isActive ? "success" : "default"} className="!m-0">
              {saved.isActive ? "Đang hoạt động" : "Ngừng hoạt động"}
            </Tag>
          ) : (
            <Tag color="warning" className="!m-0">
              Chưa khởi tạo
            </Tag>
          )}
        </InfoRow>
        <InfoRow label="Khởi tạo lúc">
          {saved ? dayjs(saved.createdAt).format("DD/MM/YYYY HH:mm") : "—"}
        </InfoRow>
        <InfoRow label="Cập nhật gần nhất">
          {saved?.updatedAt
            ? dayjs(saved.updatedAt).format("DD/MM/YYYY HH:mm")
            : "—"}
        </InfoRow>
      </div>
    </Card>
  );
};
