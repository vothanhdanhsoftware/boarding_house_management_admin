import React, { useState } from "react";
import {
  Upload,
  Image,
  Row,
  Col,
  Button,
  message,
  Typography,
  Tooltip,
  Space,
} from "antd";
import type { UploadFile } from "antd";
import type { RcFile } from "antd/es/upload";
import {
  PlusOutlined,
  PictureOutlined,
  DeleteOutlined,
  CloudUploadOutlined,
} from "@ant-design/icons";
import type { RoomImage } from "../../types/room";

const { Text } = Typography;

interface ImageUploadProps {
  images?: RoomImage[];
  onUpload?: (files: File[]) => Promise<void>;
  onDelete?: (id: number) => Promise<void>;
  editable?: boolean;
  title?: string;
  maxCount?: number;
  onRefresh?: () => void;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  images: propImages = [],
  onUpload,
  onDelete,
  editable = false,
  title = "Hình ảnh",
  maxCount = 10,
  onRefresh,
}) => {
  const images = propImages || [];
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [uploading, setUploading] = useState(false);

  const getFullUrl = (url: string) => {
    if (!url) return "";
    if (url.startsWith("http")) return url;

    const apiUrl =
      import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1";

    const baseUrl = apiUrl.replace("/api/v1", "");

    return `${baseUrl}${url}`;
  };

  const handleBeforeUpload = (file: RcFile) => {
    const isImage = file.type.startsWith("image/");
    if (!isImage) {
      message.error(`${file.name} không phải là tệp hình ảnh`);
      return Upload.LIST_IGNORE;
    }

    // Create preview URL
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const newFile: UploadFile = {
        uid: `${Date.now()}-${file.name}`,
        name: file.name,
        status: "done",
        url: reader.result as string,
        originFileObj: file,
      };
      setFileList((prev) => [...prev, newFile]);
    };

    return false; // Prevent automatic upload
  };

  const handleRemoveNew = (uid: string) => {
    setFileList((prev) => prev.filter((item) => item.uid !== uid));
  };

  const handleUpload = async () => {
    if (!onUpload || fileList.length === 0) return;

    setUploading(true);
    try {
      const files = fileList
        .map((f) => f.originFileObj)
        .filter((f): f is RcFile => !!f);

      await onUpload(files);
      message.success(`Đã tải lên ${files.length} ảnh thành công`);
      setFileList([]);
      if (onRefresh) onRefresh();
    } catch (error) {
      console.error(error);
      message.error("Tải ảnh lên thất bại");
    } finally {
      setUploading(false);
    }
  };

  console.log("ImageUpload rendering with images:", images);

  return (
    <div className="image-upload-container" style={{ marginBottom: 24 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <Space size={8}>
          <PictureOutlined style={{ color: "#137fdeff", fontSize: 18 }} />
          <span
            style={{
              fontWeight: 700,
              color: "#1e293b",
              fontSize: 14,
              textTransform: "uppercase",
              letterSpacing: 0.5,
            }}
          >
            {title}
          </span>
        </Space>
        {editable && (
          <Space>
            <Text type="secondary" style={{ fontSize: 13 }}>
              Tổng cộng: {images.length + fileList.length} / {maxCount}
            </Text>
            {fileList.length > 0 && (
              <Button
                type="primary"
                icon={<CloudUploadOutlined />}
                onClick={handleUpload}
                loading={uploading}
                size="small"
                style={{ borderRadius: 6 }}
              >
                Tải lên ngay ({fileList.length})
              </Button>
            )}
          </Space>
        )}
      </div>

      <div
        style={{
          padding: "20px",
          background: "#ffffff",
          borderRadius: "16px",
          border: "1px solid #e2e8f0",
          boxShadow: "0 2px 4px rgba(0,0,0,0.02)",
        }}
      >
        <Image.PreviewGroup>
          <Row gutter={[16, 16]}>
            {/* Existing Images */}
            {images.map((img) => {
              const fullUrl = getFullUrl(img.url);
              console.log("Rendering image:", img.id, "Full URL:", fullUrl);
              return (
                <Col key={img.id} xs={12} sm={8} md={6}>
                  <div
                    style={{
                      position: "relative",
                      borderRadius: "12px",
                      border: "1px solid #f1f5f9",
                      overflow: "hidden",
                      height: "120px",
                      boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                      transition: "transform 0.2s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.transform = "translateY(-2px)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.transform = "translateY(0)")
                    }
                  >
                    <img
                      src={fullUrl}
                      alt={`Room image ${img.id}`}
                      style={{
                        width: "100%",
                        height: "120px",
                        objectFit: "cover",
                        display: "block",
                      }}
                      onError={(e) => {
                        console.error("Image failed to load:", fullUrl);
                        e.currentTarget.src =
                          "https://placehold.co/400x300?text=No+Image";
                      }}
                    />
                    {editable && onDelete && (
                      <Tooltip title="Xóa ảnh này">
                        <Button
                          type="primary"
                          danger
                          shape="circle"
                          icon={<DeleteOutlined />}
                          size="small"
                          style={{
                            position: "absolute",
                            top: 8,
                            right: 8,
                            zIndex: 2,
                            opacity: 0.8,
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            onDelete(img.id);
                          }}
                        />
                      </Tooltip>
                    )}
                  </div>
                </Col>
              );
            })}

            {/* New Previews (Selected but not uploaded) */}
            {fileList.map((file) => (
              <Col key={file.uid} xs={12} sm={8} md={6}>
                <div
                  style={{
                    position: "relative",
                    borderRadius: "12px",
                    border: "2px dashed #137fdeff",
                    overflow: "hidden",
                    height: "120px",
                    background: "#f0f9ff",
                  }}
                >
                  <Image
                    src={file.url}
                    style={{
                      width: "100%",
                      height: "120px",
                      objectFit: "cover",
                      opacity: 0.7,
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      bottom: 0,
                      left: 0,
                      right: 0,
                      background: "rgba(19, 127, 222, 0.8)",
                      color: "white",
                      fontSize: 10,
                      textAlign: "center",
                      padding: "2px 0",
                    }}
                  >
                    Chờ tải lên
                  </div>
                  <Tooltip title="Bỏ chọn">
                    <Button
                      type="default"
                      shape="circle"
                      icon={<DeleteOutlined />}
                      size="small"
                      style={{
                        position: "absolute",
                        top: 8,
                        right: 8,
                        zIndex: 2,
                        borderColor: "#ef4444",
                        color: "#ef4444",
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveNew(file.uid);
                      }}
                    />
                  </Tooltip>
                </div>
              </Col>
            ))}

            {/* Upload Button */}
            {editable && images.length + fileList.length < maxCount && (
              <Col xs={12} sm={8} md={6}>
                <Upload
                  beforeUpload={handleBeforeUpload}
                  showUploadList={false}
                  multiple
                  accept="image/*"
                >
                  <div
                    style={{
                      width: "100%",
                      height: "120px",
                      border: "2px dashed #cbd5e1",
                      borderRadius: "12px",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      alignItems: "center",
                      cursor: "pointer",
                      background: "#f8fafc",
                      transition: "all 0.3s",
                      color: "#64748b",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = "#137fdeff";
                      e.currentTarget.style.background = "#eff6ff";
                      e.currentTarget.style.color = "#137fdeff";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "#cbd5e1";
                      e.currentTarget.style.background = "#f8fafc";
                      e.currentTarget.style.color = "#64748b";
                    }}
                  >
                    <PlusOutlined style={{ fontSize: 24 }} />
                    <span
                      style={{
                        fontSize: 13,
                        marginTop: 8,
                        fontWeight: 500,
                      }}
                    >
                      Chọn hình ảnh
                    </span>
                  </div>
                </Upload>
              </Col>
            )}
          </Row>
        </Image.PreviewGroup>

        {images.length === 0 && fileList.length === 0 && (
          <div
            style={{
              textAlign: "center",
              padding: "40px 0",
              color: "#94a3b8",
              border: "1px dashed #e2e8f0",
              borderRadius: "12px",
            }}
          >
            <PictureOutlined
              style={{ fontSize: 40, marginBottom: 12, opacity: 0.5 }}
            />
            <p style={{ margin: 0, fontSize: 14 }}>
              Chưa có hình ảnh nào cho phòng này
            </p>
            {editable && (
              <p style={{ fontSize: 12, color: "#cbd5e1" }}>
                Hãy nhấn "Chọn hình ảnh" để bắt đầu
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
