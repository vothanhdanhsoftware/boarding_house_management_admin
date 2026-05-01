import {
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  PauseOutlined,
  PlayCircleOutlined,
  FilterOutlined,
  ReloadOutlined,
  PlusOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import {
  Button,
  Card,
  Col,
  DatePicker,
  Input,
  message,
  Popconfirm,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from "antd";
import { useEffect, useRef, useState } from "react";
import { staffApi } from "../../api/staff.api";
import {
  StaffPositionLabel,
  StaffStatus,
  StaffStatusLabel,
  type Staff,
} from "../../types/staff";
import { StaffColorMap, StaffStatusColorMap } from "../../constants";
import { StaffCreateModal, type StaffCreateModalRef } from "./StaffCreateModal";
import { StaffDetailModal, type StaffDetailModalRef } from "./StaffModalDetail";
import { StaffEditModal, type StaffEditModalRef } from "./StaffEditModal";
import { formatDate, formatDateTime } from "../../utils/dataFormat";
import { useDebounce } from "../../hooks/useDebounce";
// import * as XLSX from "xlsx";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";

const { Title } = Typography;
const { RangePicker } = DatePicker;

export const StaffPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const createModalRef = useRef<StaffCreateModalRef>(null);
  const detailModalRef = useRef<StaffDetailModalRef>(null);
  const editModalRef = useRef<StaffEditModalRef>(null);
  const [data, setData] = useState<Staff[]>([]);
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    position: "",
    startDate: null,
    endDate: null,
    createdAt: null,
  });
  const debounceSearch = useDebounce(filters.search, 500);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const fetchStaffs = async (
    page = pagination.current,
    limit = pagination.pageSize,
  ) => {
    setLoading(true);
    try {
      let createdAt = undefined;
      if (filters.createdAt) {
        createdAt = `${filters.createdAt[0].toISOString()}to${filters.createdAt[1].toISOString()}`;
      }

      const res = await staffApi.getStaff({
        page,
        limit,
        search: debounceSearch,
        status: filters.status || undefined,
        position: filters.position || undefined,
        startDate: filters.startDate?.toISOString() || undefined,
        endDate: filters.endDate?.toISOString() || undefined,
        createdAt: createdAt || undefined,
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

      const errResponse = error?.response?.data;

      if (Array.isArray(errResponse?.message)) {
        const fieldErrors = errResponse?.message.map((err) => ({
          name: err.property,
          errors: err.message,
        }));

        editModalRef.current?.setFields(fieldErrors);
      } else {
        message.error(errResponse?.message || "Có lỗi xảy ra");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaffs(1);
  }, [
    debounceSearch,
    filters.status,
    filters.position,
    filters.startDate,
    filters.endDate,
    filters.createdAt,
  ]);

  // Reset filter
  const handleResetFilters = () => {
    setFilters({
      search: "",
      status: "",
      position: "",
      startDate: null,
      endDate: null,
      createdAt: null,
    });
  };

  // Handle update user active
  const handleUpdateStatus = async (id: number, status: StaffStatus) => {
    try {
      await staffApi.updateStaffStatus(id, status);
      message.success("Cập nhật trạng thái thành công");
      fetchStaffs();
    } catch (error) {
      console.error(error);
      message.error("Cập nhật trạng thái thất bại");
    }
  };

  // Handle export excel
  const handleExportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Staff");

    // Title
    worksheet.mergeCells("A1:H1");
    const title = worksheet.getCell("A1");
    title.value = `DANH SÁCH NHÂN VIÊN ${formatDate(new Date().toISOString())}`;
    // Nhà trọ A Riềng
    worksheet.mergeCells("A2:H2");
    const subtitle = worksheet.getCell("A2");
    subtitle.value = "Nhà trọ A Riềng";
    subtitle.font = { size: 16, bold: true };
    subtitle.alignment = { vertical: "middle", horizontal: "center" };
    title.font = { size: 16, bold: true };
    title.alignment = { vertical: "middle", horizontal: "center" };

    // Header
    const headerRow = worksheet.addRow([
      "STT",
      "Tên nhân viên",
      "CCCD",
      "Số điện thoại",
      "Ngày sinh",
      "Giới tính",
      "Địa chỉ",
      "Chức vụ",
      "Ngày bắt đầu làm",
      "Ngày kết thúc làm",
      "Trạng thái",
      "Ghi chú",
      "Ngày tạo",
      "Ngày cập nhật",
    ]);

    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: "FFFFFF" } };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "1890FF" },
      };
      cell.alignment = { horizontal: "center" };
      cell.border = {
        top: { style: "thin" },
        bottom: { style: "thin" },
        left: { style: "thin" },
        right: { style: "thin" },
      };
    });

    data.forEach((item, index) => {
      worksheet.addRow([
        index + 1,
        item.fullName,
        item.idNumber,
        item.phone,
        formatDate(item.dateOfBirth),
        item.gender,
        item.address,
        item.position,
        formatDate(item.startDate),
        formatDate(item.endDate),
        item.status,
        item.note,
        formatDateTime(item.createdAt),
        formatDateTime(item.updatedAt),
      ]);
    });

    worksheet.columns.forEach((col) => {
      col.width = 20;
    });

    const buffer = await workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer]),
      `Danh sách nhân viên_${formatDate(new Date().toISOString())}.xlsx`,
    );
  };

  const columns: ColumnsType<Staff> = [
    {
      title: "STT",
      dataIndex: "stt",
      key: "stt",
      fixed: "left",
      render: (text, record, index) =>
        pagination.current === 1
          ? `${index + 1}`
          : `${(pagination.current - 1) * pagination.pageSize + index + 1}`,
    },
    {
      title: "Tên nhân viên",
      dataIndex: "fullName",
      key: "fullName",
      fixed: "left",
      render: (text) => <strong>{text}</strong>,
    },
    {
      title: "CCCD",
      dataIndex: "idNumber",
      key: "idNumber",
      render: (text) => text || "N/A",
    },
    {
      title: "Số điện thoại",
      dataIndex: "phone",
      key: "phone",
      render: (text) => text || "N/A",
    },
    {
      title: "Ngày sinh",
      dataIndex: "dateOfBirth",
      key: "dateOfBirth",
      render: (date: string) => formatDate(date) || "N/A",
    },
    {
      title: "Giới tính",
      dataIndex: "gender",
      key: "gender",
      render: (text) => text || "N/A",
    },
    {
      title: "Địa chỉ",
      dataIndex: "address",
      key: "address",
      render: (text) => text || "N/A",
    },
    {
      title: "Chức vụ",
      dataIndex: "position",
      key: "position",
      render: (text) => <Tag color={StaffColorMap[text]}>{text}</Tag>,
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      render: (status: StaffStatus) => (
        <Tag color={StaffStatusColorMap[status]}>
          {StaffStatusLabel[status]}
        </Tag>
      ),
    },
    {
      title: "Ngày bắt đầu làm",
      dataIndex: "startDate",
      key: "startDate",
      render: (date: string) => formatDate(date),
    },
    {
      title: "Ngày kết thúc làm",
      dataIndex: "endDate",
      key: "endDate",
      render: (date: string) => formatDate(date),
    },
    {
      title: "Ghi chú",
      dataIndex: "note",
      key: "note",
      render: (text) => text || "N/A",
    },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date: string) => formatDateTime(date),
    },
    {
      title: "Ngày cập nhật",
      dataIndex: "updatedAt",
      key: "updatedAt",
      render: (date: string) => formatDateTime(date),
    },
    {
      title: "Thao tác",
      key: "action",
      fixed: "right",
      render: (_, record: Staff) => (
        <Space size="small">
          {/*Xem chi tiết*/}
          <Button
            type="text"
            icon={<EyeOutlined />}
            title="Xem chi tiết"
            onClick={() => {
              detailModalRef.current?.handleView(record);
            }}
          />
          {/* Chỉnh sửa */}
          {record.status && (
            <Button
              type="text"
              icon={<EditOutlined />}
              title="Chỉnh sửa"
              onClick={() => {
                editModalRef.current?.handleEdit(record);
              }}
            />
          )}
          {!record.status && (
            <Button
              type="text"
              icon={<EditOutlined />}
              title="Chỉnh sửa"
              disabled
            />
          )}
          {/* Ngừng hoạt động */}
          {record.status === StaffStatus.ACTIVE && (
            <>
              <Popconfirm
                title="Bạn có chắc chắn muốn ngừng hoạt động nhân viên này?"
                onConfirm={() =>
                  handleUpdateStatus(record.id, StaffStatus.INACTIVE)
                }
                okText="Có"
                cancelText="Không"
              >
                <Button
                  type="text"
                  icon={<PauseOutlined />}
                  title="Ngừng hoạt động"
                />
              </Popconfirm>
              <Popconfirm
                title="Bạn có chắc chắn muốn cho nhân viên này nghỉ việc?"
                onConfirm={() =>
                  handleUpdateStatus(record.id, StaffStatus.RESIGNED)
                }
                okText="Có"
                cancelText="Không"
              >
                <Button
                  type="text"
                  icon={<PauseOutlined />}
                  title="Nghỉ việc"
                />
              </Popconfirm>
            </>
          )}
          {/* Hoạt động */}
          {record.status === StaffStatus.INACTIVE && (
            <>
              <Popconfirm
                title="Bạn có chắc chắn muốn kích hoạt lại nhân viên này?"
                onConfirm={() =>
                  handleUpdateStatus(record.id, StaffStatus.ACTIVE)
                }
                okText="Có"
                cancelText="Không"
              >
                <Button
                  type="text"
                  icon={<PlayCircleOutlined />}
                  title="Hoạt động"
                />
              </Popconfirm>
              <Popconfirm
                title="Bạn có chắc chắn muốn cho nhân viên này nghỉ việc?"
                onConfirm={() =>
                  handleUpdateStatus(record.id, StaffStatus.RESIGNED)
                }
                okText="Có"
                cancelText="Không"
              >
                <Button
                  type="text"
                  icon={<PauseOutlined />}
                  title="Nghỉ việc"
                />
              </Popconfirm>
            </>
          )}
          {/* Nghỉ việc */}
          {record.status === StaffStatus.RESIGNED && (
            <Button
              type="text"
              icon={<PauseOutlined />}
              disabled
              title="Đã nghỉ việc"
            />
          )}
          {/* Xóa */}
          <Popconfirm
            title="Bạn có chắc chắn muốn xóa nhân viên này?"
            onConfirm={() =>
              handleUpdateStatus(record.id, StaffStatus.INACTIVE)
            }
            okText="Xóa"
            cancelText="Hủy"
          >
            <Button type="text" icon={<DeleteOutlined />} title="Xóa" />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="staff-page">
      {/* Bộ lọc */}
      <Card className="mb-4 shadow-sm border-0 rounded-2xl">
        <Row gutter={[16, 16]} align="bottom">
          <Col xs={24} sm={12} md={8} lg={10}>
            <p className="text-xs font-bold text-slate-600 uppercase mb-2 ml-1">
              Tìm kiếm
            </p>
            <Input
              placeholder="Tìm kiếm tên, CCCD, số điện thoại..."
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
                  Chức vụ
                </p>
                <Select
                  style={{ width: "100%" }}
                  className="w-full h-12 rounded-2xl border-slate-100"
                  placeholder="Chọn chức vụ"
                  value={filters.position || undefined}
                  onChange={(val) => setFilters({ ...filters, position: val })}
                  allowClear
                >
                  {Object.entries(StaffPositionLabel).map(([key, value]) => (
                    <Select.Option key={key} value={key}>
                      {value}
                    </Select.Option>
                  ))}
                </Select>
              </Col>
              <Col xs={24} sm={12} md={8} lg={6}>
                <p className="text-xs font-bold text-slate-600 uppercase mb-2 ml-1">
                  Trạng thái
                </p>
                <Select
                  style={{ width: "100%" }}
                  className="w-full h-12 rounded-2xl border-slate-100"
                  placeholder="Chọn trạng thái"
                  value={filters.status || undefined}
                  onChange={(val) => setFilters({ ...filters, status: val })}
                  allowClear
                >
                  {Object.entries(StaffStatusLabel).map(([key, value]) => (
                    <Select.Option key={key} value={key}>
                      {value}
                    </Select.Option>
                  ))}
                </Select>
              </Col>
              <Col xs={24} sm={12} md={8} lg={6}>
                <p className="text-xs font-bold text-slate-600 uppercase mb-2 ml-1">
                  Ngày bắt đầu làm việc
                </p>
                <DatePicker
                  style={{ width: "100%" }}
                  className="w-full h-12 rounded-2xl border-slate-100"
                  placeholder="Chọn ngày bắt đầu"
                  value={filters.startDate || undefined}
                  onChange={(val) => setFilters({ ...filters, startDate: val })}
                  allowClear
                />
              </Col>
              <Col xs={24} sm={12} md={8} lg={6}>
                <p className="text-xs font-bold text-slate-600 uppercase mb-2 ml-1">
                  Ngày kết thúc làm việc
                </p>
                <DatePicker
                  style={{ width: "100%" }}
                  className="w-full h-12 rounded-2xl border-slate-100"
                  placeholder="Chọn ngày kết thúc"
                  value={filters.endDate || undefined}
                  onChange={(val) => setFilters({ ...filters, endDate: val })}
                  allowClear
                />
              </Col>
              <Col xs={24} sm={12} md={8} lg={8}>
                <p className="text-xs font-bold text-slate-600 uppercase mb-2 ml-1">
                  Thời gian tạo
                </p>
                <RangePicker
                  style={{ width: "100%" }}
                  className="w-full h-12 rounded-2xl border-slate-100"
                  placeholder={["Từ ngày", "Đến ngày"]}
                  value={filters.createdAt}
                  onChange={(val) => setFilters({ ...filters, createdAt: val })}
                />
              </Col>
            </>
          )}
        </Row>
      </Card>

      {/* Bảng dữ liệu */}
      <Card
        title={
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "right",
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
              Danh sách nhân viên
            </Title>

            {/* Xuất file excel */}
            <Space>
              <Button
                type="primary"
                icon={<DownloadOutlined />}
                onClick={() => {
                  handleExportExcel();
                }}
              >
                Xuất file excel
              </Button>

              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => {
                  createModalRef.current?.handleOpen();
                }}
              >
                Thêm nhân viên
              </Button>
            </Space>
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
              fetchStaffs(page, pageSize);
            },
            position: ["bottomCenter"],
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "50", "100"],
            showTotal: (total, range) => {
              return (
                <span>
                  {range[0]} - {range[1]} trên {total} nhân viên
                </span>
              );
            },
          }}
          scroll={{ x: "max-content" }}
        />
      </Card>

      <StaffCreateModal ref={createModalRef} onSuccess={fetchStaffs} />
      <StaffDetailModal modalRef={detailModalRef} />
      <StaffEditModal ref={editModalRef} onSuccess={fetchStaffs} />
    </div>
  );
};
