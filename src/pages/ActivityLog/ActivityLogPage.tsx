import React, { useEffect, useState } from "react";
import {
  FilterOutlined,
  ReloadOutlined,
  DownloadOutlined,
  HistoryOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import {
  Button,
  Card,
  Col,
  DatePicker,
  Input,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  Tooltip,
} from "antd";
import { auditLogApi } from "../../api/auditLog.api";
import {
  type AuditLog,
  AuditLogModule,
  AuditLogType,
} from "../../types/auditLog";
import { formatDateTime } from "../../utils/dataFormat";
import { useDebounce } from "../../hooks/useDebounce";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const ModuleLabel: Record<AuditLogModule, string> = {
  [AuditLogModule.USER]: "Người dùng",
  [AuditLogModule.STAFF]: "Nhân viên",
  [AuditLogModule.TENANT]: "Khách thuê",
  [AuditLogModule.ROOM]: "Phòng",
  [AuditLogModule.ROOM_SERVICE]: "Dịch vụ phòng",
  [AuditLogModule.CONTRACT]: "Hợp đồng",
  [AuditLogModule.INVOICE]: "Hóa đơn",
  [AuditLogModule.SERVICE]: "Dịch vụ",
  [AuditLogModule.TRANSACTION]: "Giao dịch",
  [AuditLogModule.BOARDING_HOUSE]: "Nhà trọ",
};

const TypeLabel: Record<AuditLogType, string> = {
  [AuditLogType.CREATE]: "Thêm mới",
  [AuditLogType.UPDATE]: "Cập nhật",
  [AuditLogType.DELETE]: "Xóa",
  [AuditLogType.LOGIN]: "Đăng nhập",
  [AuditLogType.LOGOUT]: "Đăng xuất",
  [AuditLogType.CHANGE_STATUS]: "Đổi trạng thái",
  [AuditLogType.PAYMENT]: "Thanh toán",
  [AuditLogType.TEXT]: "Ghi chú",
};

const TypeColor: Record<AuditLogType, string> = {
  [AuditLogType.CREATE]: "green",
  [AuditLogType.UPDATE]: "blue",
  [AuditLogType.DELETE]: "red",
  [AuditLogType.LOGIN]: "cyan",
  [AuditLogType.LOGOUT]: "volcano",
  [AuditLogType.CHANGE_STATUS]: "purple",
  [AuditLogType.PAYMENT]: "gold",
  [AuditLogType.TEXT]: "default",
};

export const ActivityLogPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<AuditLog[]>([]);
  const [filters, setFilters] = useState({
    search: "",
    module: undefined as AuditLogModule | undefined,
    type: undefined as AuditLogType | undefined,
    dateRange: null,
  });
  const debounceSearch = useDebounce(filters.search, 500);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const fetchLogs = async (
    page = pagination.current,
    limit = pagination.pageSize,
  ) => {
    setLoading(true);
    try {
      const res = await auditLogApi.getAuditLogs({
        page,
        limit,
        search: debounceSearch,
        module: filters.module,
        type: filters.type,
        startDate: filters.dateRange?.[0]?.toISOString(),
        endDate: filters.dateRange?.[1]?.toISOString(),
      });
      setData(res.data);
      setPagination((prev) => ({
        ...prev,
        current: res.page,
        total: res.total,
        pageSize: res.limit,
      }));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs(1);
  }, [debounceSearch, filters.module, filters.type, filters.dateRange]);

  const handleResetFilters = () => {
    setFilters({
      search: "",
      module: undefined,
      type: undefined,
      dateRange: null,
    });
  };

  const handleExportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("ActivityLogs");

    worksheet.addRow([
      "STT",
      "Thời gian",
      "Người thực hiện",
      "Hành động",
      "Module",
      "Nội dung",
    ]);
    data.forEach((item, index) => {
      worksheet.addRow([
        index + 1,
        formatDateTime(item.createdAt),
        item.user?.username || item.userId || "Hệ thống",
        TypeLabel[item.type!] || item.type,
        ModuleLabel[item.module!] || item.module,
        item.message,
      ]);
    });

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer]),
      `Lich_su_hoat_dong_${new Date().getTime()}.xlsx`,
    );
  };

  const columns: ColumnsType<AuditLog> = [
    {
      title: "STT",
      key: "stt",
      width: 60,
      align: "center",
      render: (_, __, index) =>
        pagination.total -
        (pagination.current - 1) * pagination.pageSize -
        index,
    },
    {
      title: "Thời gian",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 180,
      render: (date) => <Text>{formatDateTime(date)}</Text>,
    },
    {
      title: "Người thực hiện",
      dataIndex: "user",
      key: "user",
      width: 150,
      render: (user) => <Text strong>{user?.username || "N/A"}</Text>,
    },
    {
      title: "Hành động",
      dataIndex: "type",
      key: "type",
      width: 130,
      render: (type: AuditLogType) => (
        <Tag color={TypeColor[type]} style={{ borderRadius: "6px" }}>
          {TypeLabel[type] || type}
        </Tag>
      ),
    },
    {
      title: "Phân mục",
      dataIndex: "module",
      key: "module",
      width: 130,
      render: (module: AuditLogModule) => (
        <Tag color="cyan" style={{ borderRadius: "6px" }}>
          {ModuleLabel[module] || module}
        </Tag>
      ),
    },
    {
      title: "Nội dung",
      dataIndex: "message",
      key: "message",
      render: (message) => <Text italic>{message}</Text>,
    },
    {
      title: "Chi tiết",
      key: "details",
      width: 100,
      align: "center",
      render: () => (
        <Tooltip title="Xem chi tiết (Tính năng đang phát triển)">
          <Button type="text" icon={<HistoryOutlined />} disabled />
        </Tooltip>
      ),
    },
  ];

  return (
    <div className="activity-log-page">
      <Card className="mb-4 shadow-sm border-0 rounded-2xl">
        <Row gutter={[16, 16]} align="bottom">
          <Col xs={24} sm={12} md={8} lg={10}>
            <p className="text-xs font-bold text-slate-600 uppercase mb-2 ml-1">
              Tìm kiếm thông điệp
            </p>
            <Input
              placeholder="Tìm kiếm nội dung lịch sử..."
              value={filters.search}
              className="w-full h-12 rounded-2xl border-slate-100 shadow-sm"
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value })
              }
              allowClear
              prefix={<FilterOutlined className="text-slate-400" />}
            />
          </Col>
          <Col xs={24} sm={12} md={8} lg={14}>
            <Space size="middle" className="h-12 flex items-end">
              <Button
                type={showAdvancedFilters ? "primary" : "default"}
                icon={<FilterOutlined />}
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className="h-12 rounded-2xl border-slate-100 px-6 shadow-sm"
              >
                Bộ lọc nâng cao
              </Button>
              <Button
                icon={<ReloadOutlined />}
                onClick={handleResetFilters}
                className="h-12 rounded-2xl border-slate-100 px-6 shadow-sm"
              >
                Làm mới
              </Button>
            </Space>
          </Col>

          {showAdvancedFilters && (
            <>
              <Col xs={24} sm={12} md={8} lg={6}>
                <p className="text-xs font-bold text-slate-600 uppercase mb-2 ml-1">
                  Phân mục (Module)
                </p>
                <Select
                  style={{ width: "100%" }}
                  className="w-full h-12 rounded-2xl border-slate-100"
                  placeholder="Tất cả module"
                  value={filters.module}
                  onChange={(val) => setFilters({ ...filters, module: val })}
                  allowClear
                >
                  {Object.entries(ModuleLabel).map(([key, value]) => (
                    <Select.Option key={key} value={key}>
                      {value}
                    </Select.Option>
                  ))}
                </Select>
              </Col>
              <Col xs={24} sm={12} md={8} lg={6}>
                <p className="text-xs font-bold text-slate-600 uppercase mb-2 ml-1">
                  Loại hành động
                </p>
                <Select
                  style={{ width: "100%" }}
                  className="w-full h-12 rounded-2xl border-slate-100"
                  placeholder="Tất cả loại"
                  value={filters.type}
                  onChange={(val) => setFilters({ ...filters, type: val })}
                  allowClear
                >
                  {Object.entries(TypeLabel).map(([key, value]) => (
                    <Select.Option key={key} value={key}>
                      {value}
                    </Select.Option>
                  ))}
                </Select>
              </Col>
              <Col xs={24} sm={12} md={8} lg={8}>
                <p className="text-xs font-bold text-slate-600 uppercase mb-2 ml-1">
                  Khoảng thời gian
                </p>
                <RangePicker
                  style={{ width: "100%" }}
                  className="w-full h-12 rounded-2xl border-slate-100"
                  placeholder={["Từ ngày", "Đến ngày"]}
                  value={filters.dateRange}
                  onChange={(val) => setFilters({ ...filters, dateRange: val })}
                />
              </Col>
            </>
          )}
        </Row>
      </Card>

      <Card
        title={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Title
              level={4}
              style={{
                margin: 0,
                fontFamily: "sans-serif",
                fontStyle: "italic",
              }}
            >
              Nhật ký hoạt động hệ thống
            </Title>
            <Button
              type="primary"
              icon={<DownloadOutlined />}
              onClick={handleExportExcel}
            >
              Xuất lịch sử (Excel)
            </Button>
          </div>
        }
      >
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            onChange: (page, pageSize) => {
              setPagination((prev) => ({ ...prev, current: page, pageSize }));
              fetchLogs(page, pageSize);
            },
            position: ["bottomCenter"],
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "50", "100"],
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} items`,
          }}
          scroll={{ x: "max-content" }}
        />
      </Card>
    </div>
  );
};
