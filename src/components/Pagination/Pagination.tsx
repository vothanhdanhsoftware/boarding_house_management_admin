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
  const startRecord = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endRecord = Math.min(currentPage * pageSize, total);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-4 px-4 sm:px-6 bg-white border-t border-slate-100">
      <div className="text-sm sm:text-md font-medium text-slate-500 order-2 sm:order-1 text-center sm:text-left w-full sm:w-auto">
        Hiển thị <span className="font-semibold">{startRecord}</span> đến{" "}
        <span className="font-semibold">{endRecord}</span> trong tổng số{" "}
        <span className="font-semibold">{total}</span> bản ghi
      </div>
      <div className="order-1 sm:order-2 w-full sm:w-auto flex flex-wrap items-center justify-center sm:justify-end pb-2 sm:pb-0">
        <AntPagination
          current={currentPage}
          total={total}
          onChange={(page, pageSize) => onChange({ page, limit: pageSize })}
          pageSize={pageSize}
          responsive={true}
          showSizeChanger={true}
          pageSizeOptions={[10, 20, 50, 100]}
          showTotal={undefined}
          showQuickJumper={false}
        />
      </div>
    </div>
  );
};
