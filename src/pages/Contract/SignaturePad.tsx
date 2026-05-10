import React, { forwardRef } from "react";
import SignatureCanvas from "react-signature-canvas";
import { Button, Space } from "antd";

interface SignaturePadProps {
  onSave: (dataUrl: string) => void;
}

interface SignatureRef {
  clear: () => void;
}

const SignaturePad = forwardRef<SignatureRef, SignaturePadProps>(
  ({ onSave }, ref) => {
    const sigRef = React.useRef<SignatureCanvas | null>(null);

    const handleSave = () => {
      if (sigRef.current) {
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
        <div className="border-2 border-dashed border-gray-300 rounded-2xl bg-gray-50 p-4">
          <SignatureCanvas
            ref={sigRef}
            penColor="black"
            canvasProps={{
              width: 1050,
              height: 220,
              className: "rounded-xl bg-white",
            }}
          />
        </div>

        <Space className="mt-6">
          <Button type="primary" size="large" onClick={handleSave}>
            Lưu chữ ký
          </Button>
          <Button size="large" danger onClick={handleClear}>
            Xóa chữ ký
          </Button>
        </Space>
      </div>
    );
  },
);

export default SignaturePad;
