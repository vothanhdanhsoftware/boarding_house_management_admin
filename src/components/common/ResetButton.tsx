import { Button } from "antd";
import { ReloadOutlined } from "@ant-design/icons";

interface ResetButtonProps {
  onClick: () => void;
}

export const ResetButton = ({ onClick }: ResetButtonProps) => {
  return (
    <Button
      icon={<ReloadOutlined />}
      onClick={onClick}
      className="h-12 px-6 rounded-2xl font-medium border-gray-200"
    >
      Làm mới
    </Button>
  );
};
