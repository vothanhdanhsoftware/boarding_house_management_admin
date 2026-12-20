import { useNavigate } from "react-router-dom";
import { useIsMobile } from "../useIsMobile";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useDebounce } from "../useDebounce";
import { ContractStatus, type ContractSummary } from "../../types/contract";
import dayjs from "dayjs";
import { roomApi } from "../../api/room.api";
import { tenantApi } from "../../api/tenant.api";
import { contractApi } from "../../api/contract.api";
import { message } from "antd";
import { queryKeys } from "./queryKeys";

export type ContractFilters = {
  status?: ContractStatus;
  dateRange?: [dayjs.Dayjs, dayjs.Dayjs] | null;
  roomId?: number;
  tenantId?: number;
};

export const ContractFiltersDefault = {
  status: undefined as ContractStatus | undefined,
  dateRange: null as [dayjs.Dayjs, dayjs.Dayjs] | null,
  roomId: undefined as number | undefined,
  tenantId: undefined as number | undefined,
};

export type ContractListConfig = {
  search: string;
  filters: ContractFilters;
  pagination: {
    current: number;
    pageSize: number;
    total: number;
  };
};

export const useContract = () => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const queryClient = useQueryClient();

  // State Management
  const [filters, setFilters] = useState<ContractFilters>(
    ContractFiltersDefault,
  );
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [searchText, setSearchText] = useState("");
  const debouncedSearchText = useDebounce(searchText, 500);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  // ROOM
  const { data: rooms = [] } = useQuery({
    queryKey: queryKeys.rooms,
    queryFn: async () => {
      const res = await roomApi.getRooms();
      return res.data;
    },
    staleTime: 1000 * 60 * 5,
  });

  // TENANT
  const { data: tenants = [] } = useQuery({
    queryKey: queryKeys.tenants,
    queryFn: async () => {
      const res = await tenantApi.getTenants();
      return res.data;
    },
    staleTime: 1000 * 60 * 5,
  });

  // CONTRACT SUMMARY
  const { data: summary, isLoading: summaryLoading } = useQuery<ContractSummary>({
    queryKey: queryKeys.contracts.summary,
    queryFn: async () => {
      const res = await contractApi.getContracts({ page: 1, limit: 1000 });
      const countBy = (status: ContractStatus) =>
        res.data.filter((contract) => contract.status === status).length;

      return {
        total: res.total,
        draft: countBy(ContractStatus.DRAFT),
        pending: countBy(ContractStatus.PENDING),
        active: countBy(ContractStatus.ACTIVE),
        expired: countBy(ContractStatus.EXPIRED),
        terminated: countBy(ContractStatus.TERMINATED),
      };
    },
    staleTime: 1000 * 60 * 5,
  });

  // CONTRACT
  const { data: contractData, isLoading } = useQuery({
    queryKey: queryKeys.contracts.list({
      page: pagination.current,
      pageSize: pagination.pageSize,
      search: debouncedSearchText,
      roomId: filters.roomId,
      tenantId: filters.tenantId,
      status: filters.status,
      startDate: filters.dateRange?.[0]?.format("YYYY-MM-DD"),
      endDate: filters.dateRange?.[1]?.format("YYYY-MM-DD"),
    }),
    queryFn: async () => {
      const res = await contractApi.getContracts({
        page: pagination.current,
        limit: pagination.pageSize,
        search: debouncedSearchText,
        status: filters.status,
        roomId: filters.roomId,
        tenantId: filters.tenantId,
        fromDate: filters.dateRange?.[0]?.format("YYYY-MM-DD"),
        toDate: filters.dateRange?.[1]?.format("YYYY-MM-DD"),
      });
      return res;
    },
    staleTime: 1000 * 60 * 5,
  });

  const confirmMutation = useMutation({
    mutationFn: (id: number) => contractApi.confirmContract(id),
    onSuccess: () => {
      message.success("Kích hoạt hợp đồng thành công");
      queryClient.invalidateQueries({ queryKey: ["contracts"] });
    },
    onError: () => {
      message.error("Có lỗi xảy ra khi kích hoạt hợp đồng");
    },
  });

  const contracts = contractData?.data || [];
  const total = contractData?.total || 0;

  const handleSearch = (value: string) => {
    setSearchText(value);
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleFiltersChange = (newFilters: Partial<ContractFilters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleResetFilters = () => {
    setSearchText("");
    setFilters({
      status: undefined,
      dateRange: null,
      roomId: undefined,
      tenantId: undefined,
    });
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  return {
    rooms,
    tenants,
    contracts,
    total,
    summary,
    summaryLoading,
    isLoading,
    filters,
    setFilters,
    handleFiltersChange,
    showAdvancedFilters,
    setShowAdvancedFilters,
    searchText,
    handleSearch,
    handleResetFilters,
    pagination,
    setPagination,
    navigate,
    isMobile,
    queryClient,
    confirmMutation,
  };
};
