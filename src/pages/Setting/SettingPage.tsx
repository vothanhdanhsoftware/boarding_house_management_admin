import React, { useCallback, useState } from "react";
import { Alert, Col, Flex, Row, Typography } from "antd";
import { useSearchParams } from "react-router-dom";
import { usePermissionStore } from "../../stores/permission.store";
import {
  AppearanceSettings,
  BillingSettings,
  GeneralSettings,
  LandlordSettings,
  SettingNav,
} from "./components";
import {
  DEFAULT_SETTING_TAB,
  SETTING_TABS,
  isSettingTabKey,
} from "./constants";
import type { SettingTabKey } from "./constants";

const { Title, Text } = Typography;

export const SettingPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");
  const activeTab: SettingTabKey = isSettingTabKey(tabParam)
    ? tabParam
    : DEFAULT_SETTING_TAB;

  // Mỗi tab tự quản lý form; trang chỉ biết tab nào còn thay đổi chưa lưu
  const [dirtyTabs, setDirtyTabs] = useState<Partial<Record<SettingTabKey, boolean>>>({});
  const setDirty = useCallback(
    (key: SettingTabKey) => (dirty: boolean) =>
      setDirtyTabs((prev) => (prev[key] === dirty ? prev : { ...prev, [key]: dirty })),
    [],
  );
  const dirtyKeys = SETTING_TABS.filter((tab) => dirtyTabs[tab.key]).map((tab) => tab.key);

  const hasPermission = usePermissionStore((state) => state.hasPermission);
  const canUpdate = hasPermission(["boarding_house:update"]);

  const handleChangeTab = (key: SettingTabKey) =>
    setSearchParams({ tab: key }, { replace: true });

  // Giữ các panel luôn được mount để không mất dữ liệu đang nhập khi chuyển tab
  const panel = (key: SettingTabKey, content: React.ReactNode) => (
    <div key={key} hidden={activeTab !== key}>
      {content}
    </div>
  );

  return (
    <div className="setting-page">
      <Flex vertical gap={16}>
        <div>
          <Title level={4} style={{ margin: 0 }}>
            Cài đặt
          </Title>
          <Text type="secondary" className="mt-0.5 block text-xs sm:text-sm">
            Thiết lập thông tin nhà trọ, hợp đồng, thanh toán và giao diện quản trị
          </Text>
        </div>

        {!canUpdate && activeTab !== "appearance" && (
          <Alert
            type="warning"
            showIcon
            title="Bạn chỉ có quyền xem cài đặt. Liên hệ quản trị viên để được cấp quyền chỉnh sửa."
          />
        )}

        <Row gutter={[16, 16]}>
          <Col xs={24} lg={6} xl={5}>
            <div className="lg:sticky lg:top-4">
              <SettingNav
                tabs={SETTING_TABS}
                activeKey={activeTab}
                dirtyKeys={dirtyKeys}
                onChange={handleChangeTab}
              />
            </div>
          </Col>
          <Col xs={24} lg={18} xl={19}>
            {panel(
              "general",
              <GeneralSettings canEdit={canUpdate} onDirtyChange={setDirty("general")} />,
            )}
            {panel(
              "landlord",
              <LandlordSettings canEdit={canUpdate} onDirtyChange={setDirty("landlord")} />,
            )}
            {panel(
              "billing",
              <BillingSettings canEdit={canUpdate} onDirtyChange={setDirty("billing")} />,
            )}
            {panel("appearance", <AppearanceSettings />)}
          </Col>
        </Row>
      </Flex>
    </div>
  );
};

export default SettingPage;
