import React, { useState } from "react";
import {
  Avatar,
  Button,
  Card,
  Checkbox,
  Col,
  Collapse,
  DatePicker,
  Divider,
  Empty,
  Flex,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
  Space,
  Tag,
  Typography,
  theme,
} from "antd";
import type { CheckboxChangeEvent } from "antd/es/checkbox";
import {
  AppstoreOutlined,
  ArrowLeftOutlined,
  ArrowRightOutlined,
  CarOutlined,
  CheckCircleFilled,
  CheckCircleOutlined,
  ClearOutlined,
  DollarOutlined,
  DropboxOutlined,
  HomeOutlined,
  ThunderboltOutlined,
  WifiOutlined,
} from "@ant-design/icons";
import type { FormInstance } from "antd";
import type { Room } from "../../../../types/room";
import { ServiceType, type Service } from "../../../../types/service";
import { formatCurrency } from "../../../../utils/helper";

const { Title, Text } = Typography;

interface Props {
  rooms: Room[];
  services: Service[];
  selectedRoom: Room | null;
  selectedServices: Service[];
  onRoomSelect: (id: number) => void;
  onServiceToggle: (id: number) => void;
  form: FormInstance;
  onNext: () => void;
  onBack: () => void;
  isFirstStep?: boolean;
}

// Map service type → icon + màu
const SERVICE_TYPE_META: Record<
  string,
  { icon: React.ReactNode; color: string; bg: string }
> = {
  [ServiceType.ELECTRICITY]: {
    icon: <ThunderboltOutlined />,
    color: "text-yellow-600",
    bg: "bg-yellow-50",
  },
  [ServiceType.WATER]: {
    icon: <DropboxOutlined />,
    color: "text-blue-500",
    bg: "bg-blue-50",
  },
  [ServiceType.INTERNET]: {
    icon: <WifiOutlined />,
    color: "text-violet-600",
    bg: "bg-violet-50",
  },
  [ServiceType.PARKING]: {
    icon: <CarOutlined />,
    color: "text-orange-500",
    bg: "bg-orange-50",
  },
  [ServiceType.CLEANING]: {
    icon: <ClearOutlined />,
    color: "text-teal-600",
    bg: "bg-teal-50",
  },
  [ServiceType.OTHER]: {
    icon: <AppstoreOutlined />,
    color: "text-gray-500",
    bg: "bg-gray-50",
  },
};

export const RoomServiceStep: React.FC<Props> = ({
  rooms,
  services,
  selectedRoom,
  selectedServices,
  onRoomSelect,
  onServiceToggle,
  form,
  onNext,
  onBack,
}) => {
  const { token } = theme.useToken();
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedFloor, setSelectedFloor] = useState<number | "all">("all");

  const floors = Array.from(new Set(rooms.map((r) => r.floor))).sort(
    (a, b) => a - b,
  );

  const filteredRooms =
    selectedFloor === "all"
      ? rooms
      : rooms.filter((r) => r.floor === selectedFloor);

  const canProceed = !!selectedRoom;

  const isAllSelected =
    services.length > 0 && selectedServices.length === services.length;
  const isSomeSelected =
    selectedServices.length > 0 && selectedServices.length < services.length;

  const handleToggleAll = (e: CheckboxChangeEvent) => {
    e.stopPropagation();
    const shouldSelectAll = !isAllSelected;

    // Nếu muốn chọn tất cả nhưng đang có một số cái đã chọn -> chọn nốt những cái chưa chọn
    // Nếu muốn bỏ chọn tất cả -> bỏ chọn những cái đã chọn
    services.forEach((service) => {
      const isSelected = selectedServices.some((s) => s.id === service.id);
      if (shouldSelectAll && !isSelected) {
        onServiceToggle(service.id);
      } else if (!shouldSelectAll && isSelected) {
        onServiceToggle(service.id);
      }
    });
  };

  const handleNext = async () => {
    try {
      await form.validateFields([
        "startDate",
        "durationMonths",
        "depositAmount",
        "paymentDueDay",
      ]);
      onNext();
    } catch (error) {
      console.log("Validation error:", error);
    }
  };

  return (
    <Flex vertical gap={24}>
      {/* ── Header ── */}
      <Flex align="center" gap={12}>
        <Avatar
          shape="square"
          size={40}
          icon={<HomeOutlined />}
          style={{
            backgroundColor: token.colorPrimaryBg,
            color: token.colorPrimary,
          }}
        />
        <div>
          <Title level={5} style={{ margin: 0 }}>
            Chọn phòng & dịch vụ
          </Title>
          <Text type="secondary">
            Chọn phòng trống, điền thông tin hợp đồng và thêm dịch vụ đi kèm
          </Text>
        </div>
      </Flex>

      {/* ── 1. Chọn phòng ── */}
      <div>
        <Flex
          align="center"
          justify="space-between"
          wrap
          gap={12}
          className="mb-3"
        >
          <Flex align="center" gap={8}>
            <Title level={5} style={{ margin: 0 }}>
              1. Chọn phòng
            </Title>
            {selectedRoom && (
              <Tag
                color="success"
                icon={<CheckCircleOutlined />}
                style={{ marginInlineEnd: 0 }}
              >
                Đã chọn: {selectedRoom.roomCode}
              </Tag>
            )}
          </Flex>

          <Space>
            <Text type="secondary">Tầng</Text>
            <Select
              value={selectedFloor}
              onChange={setSelectedFloor}
              style={{ width: 120 }}
              options={[
                { value: "all", label: "Tất cả" },
                ...floors.map((f) => ({ value: f, label: `Tầng ${f}` })),
              ]}
            />
          </Space>
        </Flex>

        {filteredRooms.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              selectedFloor === "all"
                ? "Không có phòng trống khả dụng"
                : `Không có phòng trống ở tầng ${selectedFloor}`
            }
          />
        ) : (
          <Row gutter={[12, 12]}>
            {filteredRooms.map((room) => {
              const isSelected = selectedRoom?.id === room.id;

              return (
                <Col xs={24} sm={12} lg={8} xl={6} key={room.id}>
                  <Card
                    size="small"
                    hoverable
                    onClick={() => onRoomSelect(room.id)}
                    style={{
                      borderColor: isSelected ? token.colorPrimary : undefined,
                      boxShadow: isSelected
                        ? `0 0 0 1px ${token.colorPrimary}`
                        : undefined,
                    }}
                    title={
                      <Flex align="center" gap={8}>
                        <HomeOutlined />
                        {room.roomCode}
                      </Flex>
                    }
                    extra={
                      <Space size={6}>
                        <Tag color="cyan" style={{ marginInlineEnd: 0 }}>
                          Tầng {room.floor}
                        </Tag>
                        {isSelected && (
                          <CheckCircleFilled
                            style={{ color: token.colorPrimary }}
                          />
                        )}
                      </Space>
                    }
                  >
                    <div className="font-semibold truncate" title={room.name}>
                      {room.name}
                    </div>
                    <div className="mt-1 text-lg font-semibold text-emerald-600">
                      {formatCurrency(room.price)}
                      <span className="text-sm font-normal text-slate-500">
                        {" "}
                        / tháng
                      </span>
                    </div>
                    <div className="mt-1 text-slate-600">
                      {room.area} m² · {room.capacity} người
                    </div>
                  </Card>
                </Col>
              );
            })}
          </Row>
        )}
      </div>

      {/* ── 2. Thông tin hợp đồng ── */}
      <div>
        <Title level={5} style={{ marginTop: 0, marginBottom: 12 }}>
          2. Thông tin hợp đồng
        </Title>
        <Row gutter={16}>
          <Col xs={24} sm={12} lg={6}>
            <Form.Item
              name="startDate"
              label="Ngày vào ở"
              rules={[{ required: true, message: "Vui lòng chọn ngày vào ở" }]}
            >
              <DatePicker
                format="DD/MM/YYYY"
                placeholder="Chọn ngày bắt đầu"
                style={{ width: "100%" }}
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <Form.Item
              name="paymentDueDay"
              label="Ngày thanh toán"
              rules={[
                { required: true, message: "Vui lòng chọn ngày thanh toán" },
              ]}
            >
              <Select
                placeholder="Chọn ngày"
                options={Array.from({ length: 31 }, (_, i) => ({
                  value: i + 1,
                  label: `Ngày ${i + 1}`,
                }))}
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <Form.Item
              name="durationMonths"
              label="Thời hạn thuê"
              rules={[{ required: true, message: "Vui lòng chọn thời hạn" }]}
            >
              <Select
                placeholder="Chọn thời hạn"
                options={[
                  { value: 6, label: "6 tháng" },
                  { value: 12, label: "12 tháng" },
                  { value: 24, label: "24 tháng" },
                ]}
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <Form.Item
              name="depositAmount"
              label="Tiền cọc"
              rules={[
                { required: true, message: "Vui lòng nhập số tiền cọc" },
                { pattern: /^[1-9]\d*$/, message: "Số tiền không được bằng 0" },
              ]}
            >
              <InputNumber
                placeholder="Nhập số tiền cọc"
                prefix={<DollarOutlined />}
                suffix="VNĐ"
                controls={false}
                style={{ width: "100%" }}
                formatter={(value) =>
                  `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                }
                parser={(value) => value!.replace(/\$\s?|(,*)/g, "")}
              />
            </Form.Item>
          </Col>

          <Col span={24}>
            <Form.Item name="note" label="Ghi chú" style={{ marginBottom: 0 }}>
              <Input.TextArea
                rows={2}
                maxLength={500}
                showCount
                placeholder="Ghi chú thêm cho hợp đồng (nếu có)"
              />
            </Form.Item>
          </Col>
        </Row>
      </div>

      {/* ── 3. Dịch vụ đi kèm (chỉ hiện khi đã chọn phòng) ── */}
      {selectedRoom && (
        <div>
          <Flex align="center" gap={8} className="mb-3">
            <Title level={5} style={{ margin: 0 }}>
              3. Dịch vụ đi kèm
            </Title>
            {selectedServices.length > 0 && (
              <Tag color="blue" style={{ marginInlineEnd: 0 }}>
                {selectedServices.length} dịch vụ đã chọn
              </Tag>
            )}
          </Flex>

          {services.length === 0 ? (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="Không có dịch vụ nào"
            />
          ) : (
            <Collapse
              activeKey={isExpanded ? ["services"] : []}
              onChange={(keys) => setIsExpanded(keys.length > 0)}
              items={[
                {
                  key: "services",
                  label: (
                    <Flex align="center" gap={8}>
                      <span
                        className="inline-flex"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Checkbox
                          checked={isAllSelected}
                          indeterminate={isSomeSelected}
                          onChange={handleToggleAll}
                        />
                      </span>
                      <span className="font-medium">Chọn dịch vụ</span>
                    </Flex>
                  ),
                  extra:
                    selectedServices.length > 0 && !isExpanded ? (
                      <Space size={4} wrap>
                        {selectedServices.slice(0, 3).map((s) => (
                          <Tag
                            key={s.id}
                            color="blue"
                            style={{ marginInlineEnd: 0 }}
                          >
                            {s.name}
                          </Tag>
                        ))}
                        {selectedServices.length > 3 && (
                          <Text type="secondary">
                            +{selectedServices.length - 3}
                          </Text>
                        )}
                      </Space>
                    ) : undefined,
                  children: (
                    <Row gutter={[12, 12]}>
                      {services.map((service) => {
                        const isSelected = selectedServices.some(
                          (s) => s.id === service.id,
                        );
                        const meta =
                          SERVICE_TYPE_META[service.type] ??
                          SERVICE_TYPE_META[ServiceType.OTHER];

                        return (
                          <Col xs={24} sm={12} lg={8} xl={6} key={service.id}>
                            <div
                              onClick={() => onServiceToggle(service.id)}
                              className="flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 transition-colors"
                              style={{
                                borderColor: isSelected
                                  ? token.colorPrimary
                                  : undefined,
                                backgroundColor: isSelected
                                  ? token.colorPrimaryBg
                                  : undefined,
                              }}
                            >
                              <Checkbox
                                checked={isSelected}
                                onChange={() => onServiceToggle(service.id)}
                                onClick={(e) => e.stopPropagation()}
                              />
                              <div
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${meta.bg} ${meta.color}`}
                              >
                                {meta.icon}
                              </div>
                              <div className="min-w-0">
                                <div className="truncate font-medium">
                                  {service.name}
                                </div>
                                <Text type="secondary" style={{ fontSize: 12 }}>
                                  {formatCurrency(service.unitPrice)}/
                                  {service.unit}
                                </Text>
                              </div>
                            </div>
                          </Col>
                        );
                      })}
                    </Row>
                  ),
                },
              ]}
            />
          )}
        </div>
      )}

      {/* ── Footer ── */}
      <div>
        <Divider style={{ margin: "0 0 16px" }} />
        <Flex align="center" justify="space-between" wrap gap={12}>
          {selectedRoom ? (
            <Space size="large" wrap>
              <Text>
                Phòng: <Text strong>{selectedRoom.roomCode}</Text>
              </Text>
              <Text>
                Dịch vụ: <Text strong>{selectedServices.length}</Text>
              </Text>
            </Space>
          ) : (
            <Text type="secondary">
              Chưa chọn phòng — vui lòng chọn phòng để tiếp tục
            </Text>
          )}

          <Space>
            <Button icon={<ArrowLeftOutlined />} onClick={onBack}>
              Quay lại
            </Button>
            <Button
              type="primary"
              icon={<ArrowRightOutlined />}
              iconPosition="end"
              disabled={!canProceed}
              onClick={handleNext}
            >
              Tiếp theo
            </Button>
          </Space>
        </Flex>
      </div>
    </Flex>
  );
};

