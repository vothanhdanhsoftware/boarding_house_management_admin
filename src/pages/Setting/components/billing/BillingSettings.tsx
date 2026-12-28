import React from "react";
import { Col, Flex, Form, Row } from "antd";
import { boardingHouseApi } from "../../../../api/boardingHouse.api";
import {
  SYSTEM_SETTINGS_QUERY_KEY,
  useSystemSettings,
} from "../../../../hooks/useSystemSettings";
import type {
  BillingFormValues,
  SystemSettings,
} from "../../../../types/setting";
import { LoadErrorAlert, NeedBoardingHouseAlert, SettingFormCard } from "../common";
import { useBoardingHouseInfo, useSettingsPanel } from "../../hooks";
import { BankAccountPreview } from "./BankAccountPreview";
import { BillingForm } from "./BillingForm";

const toFormValues = (data?: SystemSettings | null): BillingFormValues => ({
  invoiceDueDay: data?.invoiceDueDay ?? undefined,
  bankCode: data?.bankCode ?? undefined,
  bankAccountNo: data?.bankAccountNo ?? undefined,
  bankAccountName: data?.bankAccountName ?? undefined,
});

const orNull = (value?: string) => value?.trim() || null;

interface BillingSettingsProps {
  canEdit: boolean;
  onDirtyChange: (dirty: boolean) => void;
}

export const BillingSettings: React.FC<BillingSettingsProps> = ({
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
    successMessage: "Đã lưu cài đặt hóa đơn & thanh toán",
    onDirtyChange,
    save: (values: BillingFormValues) =>
      boardingHouseApi.updateSettings({
        invoiceDueDay: values.invoiceDueDay ?? null,
        bankCode: orNull(values.bankCode),
        bankAccountNo: orNull(values.bankAccountNo),
        bankAccountName: orNull(values.bankAccountName),
      }),
  });

  const watched = Form.useWatch([], panel.form);
  const missingHouse = !houseLoading && !house;

  return (
    <Flex vertical gap={16}>
      {isError && (
        <LoadErrorAlert
          title="Không thể tải cài đặt hóa đơn & thanh toán"
          loading={isFetching}
          onRetry={() => refetch()}
        />
      )}
      {missingHouse && <NeedBoardingHouseAlert />}

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={15}>
          <SettingFormCard
            title="Hóa đơn & thanh toán"
            description="Quy định thu tiền hằng tháng và tài khoản nhận tiền"
            loading={isLoading}
            dirty={panel.dirty}
            saving={panel.saving}
            canEdit={canEdit && !missingHouse}
            onSave={() => panel.form.submit()}
            onReset={panel.reset}
          >
            <BillingForm
              form={panel.form}
              disabled={!canEdit || isError || missingHouse}
              onValuesChange={panel.markDirty}
              onFinish={panel.submit}
            />
          </SettingFormCard>
        </Col>
        <Col xs={24} xl={9}>
          <BankAccountPreview values={watched} />
        </Col>
      </Row>
    </Flex>
  );
};
