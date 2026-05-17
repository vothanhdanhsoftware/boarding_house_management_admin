import { Input } from "antd";
import { SearchOutlined } from "@ant-design/icons";

interface SearchInputProps {
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
  className?: string;
  width?: string | number;
}

export const SearchInput = ({
  value,
  placeholder = "Tìm kiếm mã hợp đồng, khách thuê...",
  onChange,
  className = "",
  width = "400px",
}: SearchInputProps) => {
  return (
    <div className={`flex-1 min-w-0 ${className}`} style={{ maxWidth: width }}>
      <Input
        placeholder={placeholder}
        value={value}
        prefix={<SearchOutlined className="text-gray-400 mr-2" />}
        onChange={(e) => onChange(e.target.value)}
        className="h-12 rounded-2xl border-gray-100 bg-gray-50 hover:bg-gray-100 focus:bg-white transition-all shadow-none"
        allowClear
      />
    </div>
  );
};
