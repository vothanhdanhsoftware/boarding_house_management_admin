import { Button, Tooltip } from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import { useIsMobile } from "../../hooks/useIsMobile";

interface ResetButtonProps {
  onClick: () => void;
}

export const ResetButton = ({ onClick }: ResetButtonProps) => {
  const isMobile = useIsMobile();

  const btn = (
    <Button
      icon={<ReloadOutlined style={{ fontSize: 18 }} />}
      onClick={onClick}
      className={`h-12 ${
        isMobile ? "w-12 min-w-[40px]" : "px-5 min-w-[170px]"
      } rounded-2xl font-medium border-gray-200 hover:border-indigo-200 flex items-center justify-center`}
    >
      {!isMobile && "Làm mới"}
    </Button>
  );

  if (isMobile) {
    return <Tooltip title="Làm mới">{btn}</Tooltip>;
  }
  return btn;
};
