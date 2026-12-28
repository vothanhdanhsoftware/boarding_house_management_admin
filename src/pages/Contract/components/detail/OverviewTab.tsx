import React, { useState } from "react";
import { Card, Col, Divider, Flex, Row, Tabs, Tag } from "antd";
import {
  AppstoreOutlined,
  FileTextOutlined,
  UserOutlined,
} from "@ant-design/icons";
import type { Contract } from "../../../../types/contract";
import { ContractPaperView } from "./ContractPaperView";
import { ContractServicesCard } from "./ContractServicesCard";
import { ContractStats } from "./ContractStats";
import { RoomProfileCard } from "./RoomProfileCard";
import { RoommatesCard } from "./RoommatesCard";
import { SignatureStatusCard } from "./SignatureStatusCard";
import { TenantInfoCard } from "./TenantInfoCard";

interface OverviewTabProps {
  contract: Contract;
  onAddCoTenant: () => void;
  onSignContract: () => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  contract,
  onAddCoTenant,
  onSignContract,
}) => {
  const [subTab, setSubTab] = useState<"tenant" | "services" | "paper">(
    "tenant",
  );
  const coTenants = contract.coTenants || [];
  const servicesCount = contract.contractServices?.length ?? 0;

  return (
    <Flex vertical gap={16}>
      {/* Top 4 KPI Cards (No-print) */}
      <div className="no-print">
        <ContractStats contract={contract} />
      </div>

      {/* Main 2-column Workspace */}
      <Row gutter={[16, 16]} className="no-print">
        {/* Left: Unified Tabbed Workspace */}
        <Col xs={24} lg={16}>
          <Card styles={{ body: { paddingTop: 8 } }}>
            <Tabs
              activeKey={subTab}
              onChange={(key) =>
                setSubTab(key as "tenant" | "services" | "paper")
              }
              items={[
                {
                  key: "tenant",
                  label: (
                    <span className="flex items-center gap-2 font-medium">
                      <UserOutlined />
                      <span>Khách thuê & Ở ghép</span>
                      {coTenants.length > 0 && (
                        <Tag color="blue" className="!m-0">
                          +{coTenants.length}
                        </Tag>
                      )}
                    </span>
                  ),
                  children: (
                    <div className="pt-1">
                      <TenantInfoCard
                        tenant={contract.tenant}
                        maxOccupants={contract.maxOccupants}
                      />
                      <Divider className="!my-5" />
                      <RoommatesCard
                        coTenants={coTenants}
                        onAdd={onAddCoTenant}
                      />
                    </div>
                  ),
                },
                {
                  key: "services",
                  label: (
                    <span className="flex items-center gap-2 font-medium">
                      <AppstoreOutlined />
                      <span>Dịch vụ & Ghi chú</span>
                      <Tag color="blue" className="!m-0">
                        {servicesCount}
                      </Tag>
                    </span>
                  ),
                  children: (
                    <div className="pt-1">
                      <ContractServicesCard contract={contract} />
                    </div>
                  ),
                },
                {
                  key: "paper",
                  label: (
                    <span className="flex items-center gap-2 font-medium">
                      <FileTextOutlined />
                      <span>Văn bản hợp đồng</span>
                    </span>
                  ),
                  children: (
                    <div className="pt-1">
                      <ContractPaperView contract={contract} />
                    </div>
                  ),
                },
              ]}
            />
          </Card>
        </Col>

        {/* Right: Priority Signature Status + Compact Room Summary */}
        <Col xs={24} lg={8}>
          <Flex vertical gap={16}>
            <SignatureStatusCard contract={contract} onSign={onSignContract} />
            <RoomProfileCard room={contract.room} />
          </Flex>
        </Col>
      </Row>

      {/* Dedicated print-only block so printing works regardless of active tab */}
      <div className="hidden print-only">
        <ContractPaperView contract={contract} />
      </div>
    </Flex>
  );
};
