import { Button, Tooltip } from "antd";
import { FilterOutlined } from "@ant-design/icons";
import { useIsMobile } from "../../hooks/useIsMobile";

interface AdvancedFilterButtonProps {
  showAdvancedFilters: boolean;
  onClick: () => void;
}

export const AdvancedFilterButton = ({
  showAdvancedFilters,
  onClick,
}: AdvancedFilterButtonProps) => {
  const isMobile = useIsMobile();

  const btn = (
    <Button
      icon={<FilterOutlined style={{ fontSize: 18 }} />}
      onClick={onClick}
      type={showAdvancedFilters ? "primary" : "default"}
      className={`h-12 ${
        isMobile ? "w-12 min-w-[40px]" : "px-5 min-w-[170px]"
      } rounded-2xl font-medium transition-all flex items-center justify-center ${
        showAdvancedFilters
          ? "shadow-md shadow-indigo-200"
          : "border-gray-200 hover:border-indigo-200"
      }`}
    >
      {!isMobile && "Bộ lọc nâng cao"}
    </Button>
  );

  if (isMobile) {
    return <Tooltip title="Bộ lọc nâng cao">{btn}</Tooltip>;
  }
  return btn;
};
