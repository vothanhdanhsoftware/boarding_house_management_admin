import {
  Col,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Row,
  Select,
} from "antd";
import {
  ServiceType,
  ServiceUnit,
  type CreateServiceRequest,
  type Service,
} from "../../types/service";
import type { ModalStatus } from "../../types/modal";
import { useImperativeHandle, useState, forwardRef } from "react";
import type { Ref } from "react";
import { serviceApi } from "../../api/service.api";

// Interface expose ra ngoài để gọi từ parent
export interface ServiceModalRef {
  handleCreate: () => void;
  handleUpdate: (service: Service) => void;
}

interface ServiceModalProps {
  ref: Ref<ServiceModalRef>;
  onSubmitOk: () => void;
}

export const ServiceModal = forwardRef<ServiceModalRef, ServiceModalProps>(
  ({ onSubmitOk }, ref) => {
    const [form] = Form.useForm<CreateServiceRequest>();
    const [loading, setLoading] = useState(false);
    const [visible, setVisible] = useState(false);
    const [status, setStatus] = useState<ModalStatus>("create");
    const [currentId, setCurrentId] = useState<number | null>(null);

    useImperativeHandle(ref, () => ({
      handleCreate: () => {
        form.resetFields();
        setCurrentId(null);
        setVisible(true);
        setStatus("create");
      },
      handleUpdate: async (service: Service) => {
        setCurrentId(service.id);
        await findServiceById(service.id);
        setVisible(true);
        setStatus("update");
      },
    }));

    const findServiceById = async (id: number) => {
      try {
        const response = await serviceApi.getServiceById(id);
        if (response) {
          form.setFieldsValue(response);
        }
      } catch (error) {
        console.error("Error fetching service:", error);
      }
    };

    const handleClose = () => {
      setVisible(false);
      form.resetFields();
    };

    const createData = async () => {
      const valid = await form.validateFields();
      if (!valid) return;
      setLoading(true);
      try {
        const values = form.getFieldsValue();
        await serviceApi.createService(values);
        message.success("Thêm dịch vụ thành công");
        handleClose();
        onSubmitOk(); // reload table
      } catch (error) {
        console.error(error);
        message.error(error.message);
      } finally {
        setLoading(false);
      }
    };

    const updateData = async () => {
      try {
        const values = await form.validateFields();
        setLoading(true);
        await serviceApi.updateService(currentId, {
          ...values,
        });
        message.success("Cập nhật dịch vụ thành công");
        handleClose();
        onSubmitOk(); // reload table
      } catch (error) {
        console.error(error);
        message.error(error.message);
      } finally {
        setLoading(false);
      }
    };

    return (
      <Modal
        open={visible}
        onCancel={handleClose}
        title={status == "create" ? "Thêm dịch vụ" : "Cập nhật dịch vụ"}
        style={{ top: 20 }}
        width={600}
        confirmLoading={loading}
        onOk={() => {
          if (status == "create") {
            createData();
          } else {
            updateData();
          }
        }}
      >
        <Form layout="vertical" form={form} disabled={status === "view"}>
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                name="name"
                label="Tên dịch vụ"
                rules={[
                  { required: true, message: "Vui lòng nhập tên dịch vụ" },
                ]}
              >
                <Input placeholder="Nhập tên dịch vụ" />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item
                name="type"
                label="Loại dịch vụ"
                rules={[
                  { required: true, message: "Vui lòng chọn loại dịch vụ" },
                ]}
              >
                <Select
                  placeholder="Chọn loại dịch vụ"
                  options={Object.values(ServiceType).map((type) => ({
                    value: type,
                    label: type,
                  }))}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item
                name="unit"
                label="Đơn vị tính"
                rules={[
                  { required: true, message: "Vui lòng chọn đơn vị tính" },
                ]}
              >
                <Select
                  placeholder="Chọn đơn vị tính"
                  options={Object.values(ServiceUnit).map((unit) => ({
                    value: unit,
                    label: unit,
                  }))}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item
                name="unitPrice"
                label="Đơn giá"
                rules={[{ required: true, message: "Vui lòng nhập đơn giá" }]}
              >
                <InputNumber
                  placeholder="Nhập đơn giá"
                  min={0}
                  style={{ width: "100%" }}
                  value={form.getFieldValue("unitPrice")}
                />
              </Form.Item>
            </Col>
            {/* <Col span={24}>
              <Form.Item name="isActive" label="Trạng thái" initialValue={true}>
                <Select
                  options={[
                    { value: true, label: "Hoạt động" },
                    { value: false, label: "Không hoạt động" },
                  ]}
                  disabled={status == "update"}
                />
              </Form.Item>
            </Col> */}
            <Col span={24}>
              <Form.Item name="description" label="Mô tả">
                <Input.TextArea rows={3} placeholder="Nhập mô tả" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    );
  },
);
