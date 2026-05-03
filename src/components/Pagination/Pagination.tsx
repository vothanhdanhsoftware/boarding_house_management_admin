import { Pagination as AntPagination } from "antd";

export interface PaginationProps {
  currentPage: number;
  pageSize: number;
  total: number;
  onChange: ({ page, limit }: { page: number; limit: number }) => void;
}

export const Pagination = ({
  currentPage,
  pageSize,
  total,
  onChange,
}: PaginationProps) => {
  return (
    <div
      style={{ display: "flex", justifyContent: "center", marginTop: "16px" }}
    >
      <AntPagination
        current={currentPage}
        total={total}
        onChange={(page, pageSize) => onChange({ page, limit: pageSize })}
        pageSize={pageSize}
        responsive={true}
        showSizeChanger={true}
        pageSizeOptions={[10, 20, 50, 100]}
        showTotal={(total, range) =>
          `${range[0]}-${range[1]} của ${total} bản ghi`
        }
        showQuickJumper
      />
    </div>
  );
};
