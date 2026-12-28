import React from "react";
import { Col, Flex, Form, Row } from "antd";
import { boardingHouseApi } from "../../../../api/boardingHouse.api";
import {
  SYSTEM_SETTINGS_QUERY_KEY,
  useSystemSettings,
} from "../../../../hooks/useSystemSettings";
import type {
  LandlordFormValues,
  SystemSettings,
} from "../../../../types/setting";
import { LoadErrorAlert, NeedBoardingHouseAlert, SettingFormCard } from "../common";
import { useBoardingHouseInfo, useSettingsPanel } from "../../hooks";
import { ContractPartyPreview } from "./ContractPartyPreview";
import { LandlordForm } from "./LandlordForm";

const toFormValues = (data?: SystemSettings | null): LandlordFormValues => ({
  landlordName: data?.landlordName ?? undefined,
  landlordIdNumber: data?.landlordIdNumber ?? undefined,
  landlordPhone: data?.landlordPhone ?? undefined,
});

const orNull = (value?: string) => value?.trim() || null;

interface LandlordSettingsProps {
  canEdit: boolean;
  onDirtyChange: (dirty: boolean) => void;
}

export const LandlordSettings: React.FC<LandlordSettingsProps> = ({
  canEdit,
  onDirtyChange,
}) => {
  const { data: house, isLoading: houseLoading } = useBoardingHouseInfo();
  const { data, isLoading, isError, isFetching, refetch } = useSystemSettings();

  const panel = useSettingsPanel({
    data,
    loading: isLoading,
    toFormValues,
    queryKey: SYSTEM_SETTINGS_QUERY_KEY,
    successMessage: "Đã lưu thông tin chủ trọ",
    onDirtyChange,
    save: (values: LandlordFormValues) =>
      boardingHouseApi.updateSettings({
        landlordName: orNull(values.landlordName),
        landlordIdNumber: orNull(values.landlordIdNumber),
        landlordPhone: orNull(values.landlordPhone),
      }),
  });

  const watched = Form.useWatch([], panel.form);
  const missingHouse = !houseLoading && !house;

  return (
    <Flex vertical gap={16}>
      {isError && (
        <LoadErrorAlert
          title="Không thể tải cài đặt chủ trọ"
          loading={isFetching}
          onRetry={() => refetch()}
        />
      )}
      {missingHouse && <NeedBoardingHouseAlert />}

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={15}>
          <SettingFormCard
            title="Chủ trọ & hợp đồng"
            description="Thông tin bên cho thuê hiển thị trên hợp đồng"
            loading={isLoading}
            dirty={panel.dirty}
            saving={panel.saving}
            canEdit={canEdit && !missingHouse}
            onSave={() => panel.form.submit()}
            onReset={panel.reset}
          >
            <LandlordForm
              form={panel.form}
              disabled={!canEdit || isError || missingHouse}
              onValuesChange={panel.markDirty}
              onFinish={panel.submit}
            />
          </SettingFormCard>
        </Col>
        <Col xs={24} xl={9}>
          <ContractPartyPreview values={watched} />
        </Col>
      </Row>
    </Flex>
  );
};
