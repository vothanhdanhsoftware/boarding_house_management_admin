import React, { forwardRef } from "react";
import SignatureCanvas from "react-signature-canvas";
import { Button } from "antd";

interface SignaturePadProps {
  onSave: (dataUrl: string) => void;
}

interface SignatureRef {
  clear: () => void;
}

const SignaturePad = forwardRef<SignatureRef, SignaturePadProps>(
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
          className="border-2 border-dashed border-gray-300 rounded-2xl bg-gray-50 p-2 sm:p-4 overflow-hidden shadow-inner flex items-center justify-center box-border w-full"
        >
          <SignatureCanvas
            ref={sigRef}
            penColor="black"
            canvasProps={{
              width: canvasSize.width,
              height: canvasSize.height,
              className:
                "rounded-xl bg-white shadow-sm cursor-crosshair block max-w-full",
            }}
          />
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mt-4">
          <Button
            type="primary"
            size="large"
            onClick={handleSave}
            className="rounded-xl font-bold bg-[#0f2240] border-none shadow-md shadow-indigo-100 h-11 px-8 w-full sm:w-auto"
          >
            Lưu chữ ký
          </Button>
          <Button
            size="large"
            danger
            onClick={handleClear}
            className="rounded-xl font-medium h-11 px-6 w-full sm:w-auto"
          >
            Xóa chữ ký
          </Button>
        </div>
      </div>
    );
  },
);

export default SignaturePad;
