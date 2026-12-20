// src/pages/admin/contracts/components/OverviewTab.tsx
import React from "react";
import { Row, Col } from "antd";

import { ContractStats } from "./ContractStats";
import { TenantInfoCard } from "./TenantInfoCard";
import { RoommatesCard } from "./RoommatesCard";
import { ContractServicesCard } from "./ContractServicesCard";
import { RoomProfileCard } from "./RoomProfileCard";
import { SignatureStatusCard } from "./SignatureStatusCard";
import { ContractMetadataCard } from "./ContractMetadataCard";

import type { Contract } from "../../../../types/contract";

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
  return (
    <Row gutter={[24, 24]}>
      {/* Cột trái */}
      <Col xs={24} lg={16} className="flex flex-col gap-6">
        <ContractStats contract={contract} />
        <TenantInfoCard tenant={contract.tenant} />
        <RoommatesCard 
          coTenants={contract.coTenants || []} 
          onAdd={onAddCoTenant} 
        />
        <ContractServicesCard 
          contract={contract || []} 
        />
      </Col>

      {/* Cột phải */}
      <Col xs={24} lg={8} className="flex flex-col gap-6">
        <RoomProfileCard room={contract.room} />
        <SignatureStatusCard 
          contract={contract} 
          onSign={onSignContract} 
        />
        <ContractMetadataCard contract={contract} />
      </Col>
    </Row>
  );
};

