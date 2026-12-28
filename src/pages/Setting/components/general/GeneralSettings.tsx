import React from "react";
import { Alert, Col, Flex, Form, Row } from "antd";
import { boardingHouseApi } from "../../../../api/boardingHouse.api";
import type {
  BoardingHouse,
  BoardingHouseFormValues,
} from "../../../../types/boardingHouse";
import { LoadErrorAlert, SettingFormCard } from "../common";
import {
  BOARDING_HOUSE_QUERY_KEY,
  useBoardingHouseInfo,
  useSettingsPanel,
} from "../../hooks";
import { BoardingHouseForm } from "./BoardingHouseForm";
import { BoardingHousePreview } from "./BoardingHousePreview";

const toFormValues = (data?: BoardingHouse | null): BoardingHouseFormValues => ({
  name: data?.name ?? "",
  address: data?.address ?? "",
  province: data?.province ?? undefined,
  district: data?.district ?? undefined,
  ward: data?.ward ?? undefined,
  totalFloors: data?.totalFloors ?? undefined,
  description: data?.description ?? undefined,
  avatarUrl: data?.avatarUrl ?? undefined,
});

const clean = (value?: string | null) => value?.trim() || undefined;

interface GeneralSettingsProps {
  canEdit: boolean;
  onDirtyChange: (dirty: boolean) => void;
}

export const GeneralSettings: React.FC<GeneralSettingsProps> = ({
  canEdit,
  onDirtyChange,
}) => {
  const { data, isLoading, isError, isFetching, refetch } = useBoardingHouseInfo();

  const panel = useSettingsPanel({
    data,
    loading: isLoading,
    toFormValues,
    queryKey: BOARDING_HOUSE_QUERY_KEY,
    successMessage: "Đã lưu thông tin nhà trọ",
    onDirtyChange,
    save: (values: BoardingHouseFormValues) =>
      boardingHouseApi.update({
        name: clean(values.name),
        address: clean(values.address),
        province: clean(values.province),
        district: clean(values.district),
        ward: clean(values.ward),
        description: clean(values.description),
        totalFloors: values.totalFloors ?? undefined,
        avatarUrl: clean(values.avatarUrl),
      }),
  });

  const watched = Form.useWatch([], panel.form);

  return (
    <Flex vertical gap={16}>
      {isError && (
        <LoadErrorAlert
          title="Không thể tải thông tin nhà trọ"
          loading={isFetching}
          onRetry={() => refetch()}
        />
      )}
      {!isError && !isLoading && !data && (
        <Alert
          type="info"
          showIcon
          title="Chưa có thông tin nhà trọ"
          description="Điền tên và địa chỉ rồi bấm Lưu thay đổi để khởi tạo hồ sơ nhà trọ."
        />
      )}

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={15}>
          <SettingFormCard
            title="Thông tin nhà trọ"
            description="Hồ sơ dùng chung cho toàn hệ thống, hợp đồng và hóa đơn"
            loading={isLoading}
            dirty={panel.dirty}
            saving={panel.saving}
            canEdit={canEdit}
            onSave={() => panel.form.submit()}
            onReset={panel.reset}
          >
            <BoardingHouseForm
              form={panel.form}
              disabled={!canEdit || isError}
              onValuesChange={panel.markDirty}
              onFinish={panel.submit}
            />
          </SettingFormCard>
        </Col>
        <Col xs={24} xl={9}>
          <BoardingHousePreview values={watched} saved={data} />
        </Col>
      </Row>
    </Flex>
  );
};
