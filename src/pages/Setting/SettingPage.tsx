import React, { useRef, useState } from "react";
import {
  Card,
  Form,
  Input,
  Button,
  message,
  Divider,
  Row,
  Col,
  Space,
} from "antd";
import {
  SaveOutlined,
  HomeOutlined,
  PhoneOutlined,
  MailOutlined,
  UserOutlined,
  ClearOutlined,
} from "@ant-design/icons";
import SignatureCanvas from "react-signature-canvas";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

export const SettingPage: React.FC = () => {
  const [form] = Form.useForm();
  const sigCanvas = useRef<SignatureCanvas>(null);
  const [loading, setLoading] = useState(false);
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(
    {
      lat: 10.847952279443133,
      lng: 106.64285489999999,
    },
  );

  const LocationMarker = () => {
    useMapEvents({
      click(e) {
        setPosition(e.latlng);
        form.setFieldsValue({
          latitude: e.latlng.lat,
          longitude: e.latlng.lng,
        });
      },
    });

    return position === null ? null : <Marker position={position}></Marker>;
  };

  const onFinish = (values: any) => {
    setLoading(true);
    // Lấy dữ liệu chữ ký dạng base64
    const signature = sigCanvas.current?.isEmpty()
      ? null
      : sigCanvas.current?.getTrimmedCanvas().toDataURL("image/png");

    const payload = {
      ...values,
      signature,
    };

    console.log("Setting payload:", payload);

    // Mock API call
    setTimeout(() => {
      setLoading(false);
      message.success("Cập nhật cài đặt thành công!");
    }, 800);
  };

  const clearSignature = () => {
    sigCanvas.current?.clear();
  };

  return (
    <div className="p-6">
      <Card
        title={<span className="text-xl font-bold">Cài đặt chung</span>}
        className="shadow-sm rounded-lg"
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            houseName: "Nhà Trọ Cao Cấp",
            address: "123 Đường ABC, Quận XYZ",
            phone: "0123456789",
            email: "chutro@example.com",
            landlordName: "Nguyễn Văn A",
          }}
        >
          <Row gutter={24}>
            <Col span={24} md={12}>
              <Divider orientation="left">Thông tin nhà trọ</Divider>
              <Form.Item
                label="Tên nhà trọ"
                name="houseName"
                rules={[
                  { required: true, message: "Vui lòng nhập tên nhà trọ!" },
                ]}
              >
                <Input
                  prefix={<HomeOutlined className="text-gray-400" />}
                  placeholder="Nhập tên nhà trọ"
                  size="large"
                />
              </Form.Item>

              <Form.Item
                label="Địa chỉ"
                name="address"
                rules={[{ required: true, message: "Vui lòng nhập địa chỉ!" }]}
              >
                <Input
                  prefix={<HomeOutlined className="text-gray-400" />}
                  placeholder="Nhập địa chỉ nhà trọ"
                  size="large"
                />
              </Form.Item>

              <Form.Item
                label="Số điện thoại liên hệ"
                name="phone"
                rules={[
                  { required: true, message: "Vui lòng nhập số điện thoại!" },
                  {
                    pattern: /^[0-9]{10,11}$/,
                    message: "Số điện thoại không hợp lệ!",
                  },
                ]}
              >
                <Input
                  prefix={<PhoneOutlined className="text-gray-400" />}
                  placeholder="Nhập số điện thoại"
                  size="large"
                />
              </Form.Item>

              <Form.Item
                label="Email"
                name="email"
                rules={[
                  { required: true, message: "Vui lòng nhập email!" },
                  { type: "email", message: "Email không hợp lệ!" },
                ]}
              >
                <Input
                  prefix={<MailOutlined className="text-gray-400" />}
                  placeholder="Nhập email"
                  size="large"
                />
              </Form.Item>
            </Col>

            <Col span={24} md={12}>
              <Divider orientation="left">Thông tin chủ trọ</Divider>
              <Form.Item
                label="Tên chủ trọ"
                name="landlordName"
                rules={[
                  { required: true, message: "Vui lòng nhập tên chủ trọ!" },
                ]}
              >
                <Input
                  prefix={<UserOutlined className="text-gray-400" />}
                  placeholder="Nhập tên chủ trọ"
                  size="large"
                />
              </Form.Item>

              <Form.Item label="Chữ ký chủ trọ">
                <div className="border border-gray-300 rounded-lg overflow-hidden bg-white mb-2">
                  <SignatureCanvas
                    ref={sigCanvas}
                    penColor="black"
                    canvasProps={{
                      className: "sigCanvas w-full h-48",
                    }}
                  />
                </div>
                <div className="flex justify-end">
                  <Button
                    type="default"
                    danger
                    icon={<ClearOutlined />}
                    onClick={clearSignature}
                  >
                    Xóa chữ ký
                  </Button>
                </div>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={24}>
              <Divider orientation="left">Vị trí bản đồ</Divider>
              <div className="h-80 w-full mb-4 rounded-lg overflow-hidden border border-gray-300">
                <MapContainer
                  center={[10.762622, 106.660172]}
                  zoom={13}
                  scrollWheelZoom={true}
                  className="h-full w-full z-0"
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <LocationMarker />
                </MapContainer>
              </div>
              <Row gutter={16}>
                <Col span={12} md={6}>
                  <Form.Item
                    label="Vĩ độ (Latitude)"
                    name="latitude"
                    initialValue={10.762622}
                  >
                    <Input readOnly className="bg-gray-50" />
                  </Form.Item>
                </Col>
                <Col span={12} md={6}>
                  <Form.Item
                    label="Kinh độ (Longitude)"
                    name="longitude"
                    initialValue={106.660172}
                  >
                    <Input readOnly className="bg-gray-50" />
                  </Form.Item>
                </Col>
              </Row>
            </Col>
          </Row>

          <Divider />

          <div className="flex justify-end">
            <Space>
              <Button size="large" onClick={() => form.resetFields()}>
                Hủy bỏ
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                icon={<SaveOutlined />}
                loading={loading}
              >
                Lưu cài đặt
              </Button>
            </Space>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default SettingPage;
