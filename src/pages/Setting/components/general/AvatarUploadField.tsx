import React, { useState } from "react";
import { Avatar, Button, Flex, Typography, Upload, message } from "antd";
import type { UploadProps } from "antd";
import {
  DeleteOutlined,
  HomeOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import { uploadApi } from "../../../../api/upload.api";
import { getFullUrl } from "../../../../utils/helper";

const { Text } = Typography;

const MAX_SIZE_MB = 5;

interface AvatarUploadFieldProps {
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
}

export const AvatarUploadField: React.FC<AvatarUploadFieldProps> = ({
  value,
  onChange,
  disabled,
}) => {
  const [uploading, setUploading] = useState(false);

  const beforeUpload: UploadProps["beforeUpload"] = (file) => {
    if (!file.type.startsWith("image/")) {
      message.error("Chỉ hỗ trợ tệp hình ảnh");
      return Upload.LIST_IGNORE;
    }
    if (file.size / 1024 / 1024 > MAX_SIZE_MB) {
      message.error(`Ảnh không được vượt quá ${MAX_SIZE_MB}MB`);
      return Upload.LIST_IGNORE;
    }
    return true;
  };

  const customRequest: UploadProps["customRequest"] = async (options) => {
    try {
      setUploading(true);
      const res = await uploadApi.uploadSingle(options.file as File);
      onChange?.(res.url);
      options.onSuccess?.(res);
      message.success("Đã tải ảnh lên, nhớ bấm Lưu thay đổi");
    } catch (error) {
      console.error(error);
      options.onError?.(error as Error);
      message.error("Không thể tải ảnh lên máy chủ");
    } finally {
      setUploading(false);
    }
  };

  return (
    <Flex align="center" gap={16} wrap>
      <Avatar
        shape="square"
        size={84}
        src={value ? getFullUrl(value) : undefined}
        icon={<HomeOutlined />}
        className="!rounded-xl border border-slate-200 !bg-slate-50 !text-slate-400"
      />
      <div>
        <Flex gap={8} wrap>
          <Upload
            accept="image/*"
            showUploadList={false}
            disabled={disabled}
            beforeUpload={beforeUpload}
            customRequest={customRequest}
          >
            <Button
              icon={<UploadOutlined />}
              loading={uploading}
              disabled={disabled}
            >
              {value ? "Đổi ảnh" : "Tải ảnh lên"}
            </Button>
          </Upload>
          {value && (
            <Button
              danger
              icon={<DeleteOutlined />}
              disabled={disabled || uploading}
              onClick={() => onChange?.("")}
            >
              Gỡ ảnh
            </Button>
          )}
        </Flex>
        <Text type="secondary" className="mt-2 block text-xs">
          Định dạng JPG, PNG, WEBP. Tối đa {MAX_SIZE_MB}MB.
        </Text>
      </div>
    </Flex>
  );
};
