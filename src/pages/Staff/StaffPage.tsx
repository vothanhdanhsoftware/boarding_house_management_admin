import {
  StaffCreateModal,
  StaffDetailModal,
  StaffEditModal,
  StaffFilter,
  StaffGrid,
  StaffTable,
  type StaffFilters,
} from "./components";
import { StatusSummaryCards } from "../../components/common/StatusSummaryCards";
import {
  AppstoreOutlined,
  TableOutlined,
  PlusOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import {
  Button,
  Card,
  Flex,
  message,
  Segmented,
  Space,
  Typography,
} from "antd";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { staffApi } from "../../api/staff.api";
import {
  StaffStatus,
  StaffStatusLabel,
  type Staff,
} from "../../types/staff";
import { formatDate, formatDateTime } from "../../utils/dataFormat";
import { useDebounce } from "../../hooks/useDebounce";
// import * as XLSX from "xlsx";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { Pagination } from "../../components/Pagination/Pagination";

const { Title } = Typography;

export const StaffPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [view, setView] = useState<"table" | "grid">("table");
  const [createOpen, setCreateOpen] = useState(false);
  const [editStaff, setEditStaff] = useState<Staff | null>(null);
  const [detailStaff, setDetailStaff] = useState<Staff | null>(null);
  const [filters, setFilters] = useState<StaffFilters>({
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
  });

  const { data: staffData, isLoading } = useQuery({
    queryKey: [
      "staffs",
      pagination.current,
      pagination.pageSize,
      debounceSearch,
      filters.status,
      filters.position,
      filters.startDate?.toISOString(),
      filters.endDate?.toISOString(),
      filters.createdAt?.[0]?.toISOString(),
      filters.createdAt?.[1]?.toISOString(),
    ],
    queryFn: async () => {
      let createdAt = undefined;
      if (filters.createdAt) {
        createdAt = `${filters.createdAt[0].toISOString()}to${filters.createdAt[1].toISOString()}`;
      }

      const res = await staffApi.getStaff({
        page: pagination.current,
        limit: pagination.pageSize,
        search: debounceSearch,
        status: filters.status || undefined,
        position: filters.position || undefined,
        startDate: filters.startDate?.toISOString() || undefined,
        endDate: filters.endDate?.toISOString() || undefined,
        createdAt: createdAt || undefined,
      });
      return res;
    },
    staleTime: 1000 * 60 * 5,
  });

  const staffs = staffData?.data || [];
  const total = staffData?.total || 0;

  const { data: summary, isLoading: summaryLoading } = useQuery({
    queryKey: ["staffs", "summary"],
    queryFn: staffApi.getSummary,
  });

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ["staffs"] });
    queryClient.invalidateQueries({ queryKey: ["users"] });
  };

  const handleFiltersChange = (changes: Partial<StaffFilters>) => {
    setFilters((prev) => ({ ...prev, ...changes }));
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleResetFilters = () => {
    handleFiltersChange({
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
      handleRefresh();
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

    staffs.forEach((item, index) => {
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

  return (
    <Flex vertical gap="middle">
      <StatusSummaryCards
        title="Tổng số nhân viên"
        labels={StaffStatusLabel}
        summary={summary}
        loading={summaryLoading}
        selected={filters.status || undefined}
        onSelect={(status) => handleFiltersChange({ status: status ?? "" })}
      />
      <StaffFilter
        filters={filters}
        onChange={handleFiltersChange}
        onReset={handleResetFilters}
      />

      {/* Bảng dữ liệu */}
      <Card
        title={
          <div className="flex flex-wrap items-center justify-between gap-2 py-2">
            <Title level={4} className="!m-0">Danh sách nhân viên</Title>
            <Space wrap>
              <Segmented<"table" | "grid">
                aria-label="Kiểu hiển thị danh sách nhân viên"
                value={view}
                onChange={setView}
                options={[
                  { value: "table", icon: <TableOutlined />, label: <span className="sr-only">Bảng</span> },
                  { value: "grid", icon: <AppstoreOutlined />, label: <span className="sr-only">Lưới</span> },
                ]}
              />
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
                  setCreateOpen(true);
                }}
              >
                Thêm nhân viên
              </Button>
            </Space>
          </div>
        }
      >
        {view === "table" ? (
          <StaffTable
            staffs={staffs}
            loading={isLoading}
            currentPage={pagination.current}
            pageSize={pagination.pageSize}
            total={total}
            onView={setDetailStaff}
            onEdit={setEditStaff}
            onUpdateStatus={handleUpdateStatus}
          />
        ) : (
          <StaffGrid
            staffs={staffs}
            loading={isLoading}
            onView={setDetailStaff}
            onEdit={setEditStaff}
            onUpdateStatus={handleUpdateStatus}
          />
        )}
        <Pagination
          currentPage={pagination.current}
          pageSize={pagination.pageSize}
          total={total}
          onChange={({ page, limit }) => {
            setPagination((prev) => ({
              ...prev,
              current: page,
              pageSize: limit,
            }));
          }}
        />
      </Card>

      {createOpen && (
        <StaffCreateModal onCancel={() => setCreateOpen(false)} onSuccess={handleRefresh} />
      )}
      {editStaff && (
        <StaffEditModal
          key={editStaff.id}
          staff={editStaff}
          onCancel={() => setEditStaff(null)}
          onSuccess={handleRefresh}
        />
      )}
      {detailStaff && (
        <StaffDetailModal
          key={detailStaff.id}
          staff={detailStaff}
          onCancel={() => setDetailStaff(null)}
        />
      )}
    </Flex>
  );
};
