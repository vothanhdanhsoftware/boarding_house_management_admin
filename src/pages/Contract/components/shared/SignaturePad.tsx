import React, { forwardRef } from "react";
import SignatureCanvas from "react-signature-canvas";
import { Button, Flex } from "antd";
import { CheckOutlined, DeleteOutlined } from "@ant-design/icons";

interface SignaturePadProps {
  onSave: (dataUrl: string) => void;
}

interface SignatureRef {
  clear: () => void;
}

export const SignaturePad = forwardRef<SignatureRef, SignaturePadProps>(
  ({ onSave }, ref) => {
    const sigRef = React.useRef<SignatureCanvas | null>(null);
    const containerRef = React.useRef<HTMLDivElement>(null);
    const [canvasSize, setCanvasSize] = React.useState({
      width: 600,
      height: 220,
    });

    React.useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          // contentRect.width trả về chính xác kích thước vùng chứa bên trong (đã loại trừ hoàn toàn padding)
          const newWidth = Math.floor(entry.contentRect.width);
          setCanvasSize({
            width: Math.max(newWidth, 240),
            height: window.innerWidth < 640 ? 180 : 220,
          });
        }
      });

      observer.observe(container);
      return () => observer.disconnect();
    }, []);

    const handleSave = () => {
      if (sigRef.current) {
        if (sigRef.current.isEmpty()) {
          return;
        }
        const dataUrl = sigRef.current.toDataURL("image/png");
        onSave(dataUrl);
      }
    };

    const handleClear = () => {
      sigRef.current?.clear();
    };

    React.useImperativeHandle(ref, () => ({
      clear: handleClear,
    }));

    return (
      <div>
        <div
          ref={containerRef}
          className="flex w-full items-center justify-center overflow-hidden rounded-lg border border-dashed border-gray-300 bg-gray-50 p-2 sm:p-4 box-border"
        >
          <SignatureCanvas
            ref={sigRef}
            penColor="black"
            canvasProps={{
              width: canvasSize.width,
              height: canvasSize.height,
              className:
                "block max-w-full cursor-crosshair rounded bg-white shadow-sm",
            }}
          />
        </div>

        <Flex wrap gap={12} className="mt-4">
          <Button
            type="primary"
            icon={<CheckOutlined />}
            onClick={handleSave}
          >
            Lưu chữ ký
          </Button>
          <Button danger icon={<DeleteOutlined />} onClick={handleClear}>
            Xóa chữ ký
          </Button>
        </Flex>
      </div>
    );
  },
);

