import { Button } from "antd";
import { FilterOutlined } from "@ant-design/icons";

interface AdvancedFilterButtonProps {
  showAdvancedFilters: boolean;
  onClick: () => void;
}

export const AdvancedFilterButton = ({
  showAdvancedFilters,
  onClick,
}: AdvancedFilterButtonProps) => {
  return (
    <Button
      icon={<FilterOutlined />}
      onClick={onClick}
      type={showAdvancedFilters ? "primary" : "default"}
      className={`h-12 px-6 rounded-2xl font-medium transition-all ${
        showAdvancedFilters ? "shadow-md shadow-indigo-200" : "border-gray-200"
      }`}
    >
      Bộ lọc nâng cao
    </Button>
  );
};
