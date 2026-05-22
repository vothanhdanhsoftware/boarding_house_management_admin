import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Steps, Flex, Form, Spin, message } from "antd";
import { TenantStep } from "./components/TenantStep";
import type { Tenant } from "../../types/tenant";
import { tenantApi } from "../../api/tenant.api";
import { RoomStatus, type Room } from "../../types/room";
import { roomApi } from "../../api/room.api";
import { RoomServiceStep } from "./components/RoomServiceStep";
import type { Service } from "../../types/service";
import { uploadApi } from "../../api/upload.api";
import { contractApi } from "../../api/contract.api";
import { base64ToFile } from "../../utils/helper";
import ContractPreviewStep from "./components/ContractPreviewStep";
import { useNavigate } from "react-router-dom";
import { serviceApi } from "../../api/service.api";
import dayjs from "dayjs";

export const ContractCreate: React.FC = () => {
  const [current, setCurrent] = useState(0);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  const [signatureUrl, setSignatureUrl] = useState<string | null>(null);

  const [form] = Form.useForm();

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [tenants, rooms, services] = await Promise.all([
          tenantApi.getTenants(),
          roomApi.getRooms(),
          serviceApi.getServices(),
        ]);

        setTenants(tenants.data);
        setRooms(
          rooms.data.filter(
            (room: Room) => room.status === RoomStatus.AVAILABLE,
          ),
        );
        setServices(services.data);
      } catch (error) {
        console.log(error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const handleSelectTenant = (id: number) => {
    const tenant = tenants.find((item) => item.id === id);
    if (tenant) {
      setSelectedTenant(tenant);
    }
  };

  const handleSelectRoom = (id: number) => {
    const room = rooms.find((item) => item.id === id);
    if (room) {
      setSelectedRoom(room);
    }
  };

  const handleSelectService = (id: number) => {
    setSelectedServices((prev) => {
      const isSelected = prev.some((s) => s.id === id);
      if (isSelected) {
        return prev.filter((s) => s.id !== id);
      } else {
        const service = services.find((item) => item.id === id);
        return service ? [...prev, service] : prev;
      }
    });
  };

  const handleSignatureSave = async (dataUrl: string) => {
    try {
      setIsLoading(true);
      // 1. Chuyển base64 -> File
      const file = base64ToFile(dataUrl, `signature_${Date.now()}.png`);

      // 2. Upload lên server
      const res = await uploadApi.uploadSingle(file);

      // 3. Lưu lại URL trả về
      setSignatureUrl(res.url);
      message.success("Đã lưu chữ ký thành công");
    } catch (error) {
      console.error(error);
      message.error("Không thể upload chữ ký");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedTenant || !selectedRoom || !signatureUrl) {
      message.error("Vui lòng hoàn tất đầy đủ thông tin và chữ ký");
      return;
    }

    try {
      setIsLoading(true);
      const formValues = form.getFieldsValue(true);

      // 1. Tạo hợp đồng
      const contractData = {
        roomId: selectedRoom.id,
        tenantId: selectedTenant.id,
        startDate: dayjs(formValues.startDate).toISOString(),
        durationMonths: Number(formValues.durationMonths),
        depositAmount: Number(formValues.depositAmount),
        paymentDueDay: Number(formValues.paymentDueDay),
        note: formValues.note,
        services: selectedServices.map((s) => ({ serviceId: s.id })),
      };

      const newContract = await contractApi.createContract(contractData);

      // 2. Cập nhật chữ ký
      await contractApi.uploadSignature({
        contractId: newContract.id,
        tenantSignatureUrl: signatureUrl,
      });

      message.success("Tạo hợp đồng thành công!");
      navigate("/admin/contracts/list");
    } catch (error) {
      console.error(error);
      message.error("Có lỗi xảy ra khi tạo hợp đồng");
    } finally {
      setIsLoading(false);
    }
  };

  const onChange = (value: number) => {
    if (value < current) {
      goToStep(value);
      return;
    }
    // step 1 -> 2
    if (value === 1 && !selectedTenant) {
      message.warning("Vui lòng chọn khách thuê");
      return;
    }

    // step 2 -> 3
    if (value === 2 && !selectedRoom) {
      message.warning("Vui lòng chọn phòng");
      return;
    }

    if (value === 2 && selectedServices.length === 0) {
      message.warning("Vui lòng chọn dịch vụ");
      return;
    }

    goToStep(value);
  };

  const validateStep = (step: number) => {
    // step 1: cần tenant
    if (step >= 1 && !selectedTenant) {
      return 0;
    }

    // step 2: cần room và service
    if (step > 2 && !selectedRoom && selectedServices.length === 0) {
      return 1;
    }

    return step;
  };

  const goToStep = (step: number) => {
    const validStep = validateStep(step);
    setCurrent(validStep);

    setSearchParams({
      step: String(validStep),
    });
  };

  const stepFromUrl = Number(searchParams.get("step")) || 0;
  const validStep = validateStep(stepFromUrl);

  const [prevStepUrl, setPrevStepUrl] = useState(stepFromUrl);
  const [prevTenant, setPrevTenant] = useState(selectedTenant);
  const [prevRoom, setPrevRoom] = useState(selectedRoom);
  const [prevServicesCount, setPrevServicesCount] = useState(
    selectedServices.length,
  );

  // 1. Chuẩn React 18: Đồng bộ và kiểm tra tính hợp lệ của state `current` trực tiếp trong lúc render
  if (
    current !== validStep ||
    stepFromUrl !== prevStepUrl ||
    selectedTenant !== prevTenant ||
    selectedRoom !== prevRoom ||
    selectedServices.length !== prevServicesCount
  ) {
    setPrevStepUrl(stepFromUrl);
    setPrevTenant(selectedTenant);
    setPrevRoom(selectedRoom);
    setPrevServicesCount(selectedServices.length);
    if (current !== validStep) {
      setCurrent(validStep);
    }
  }

  // 2. Cập nhật URL param (hệ thống bên ngoài) nếu URL đang ở bước không hợp lệ
  useEffect(() => {
    if (validStep !== stepFromUrl) {
      setSearchParams({ step: String(validStep) });
    }
  }, [validStep, stepFromUrl, setSearchParams]);

  const items = [
    {
      title: "Khách thuê",
    },
    {
      title: "Phòng và dịch vụ",
    },
    {
      title: "Xem lại hợp đồng",
    },
  ];

  const renderStep = () => {
    switch (current) {
      case 0:
        return (
          <Spin spinning={isLoading}>
            <TenantStep
              tenants={tenants}
              selectedTenant={selectedTenant}
              onSelect={handleSelectTenant}
              form={form}
              onNext={() => goToStep(current + 1)}
              onBack={() => goToStep(current - 1)}
              isFirstStep={true}
            />
          </Spin>
        );
      case 1:
        return (
          <Spin spinning={isLoading}>
            <RoomServiceStep
              rooms={rooms}
              selectedRoom={selectedRoom}
              onRoomSelect={handleSelectRoom}
              services={services}
              selectedServices={selectedServices}
              onServiceToggle={handleSelectService}
              form={form}
              onNext={() => goToStep(current + 1)}
              onBack={() => goToStep(current - 1)}
            />
          </Spin>
        );
      case 2:
        return (
          <ContractPreviewStep
            tenant={selectedTenant!}
            room={selectedRoom!}
            services={selectedServices}
            signatureImage={signatureUrl}
            onSignatureSave={handleSignatureSave}
            onBack={() => goToStep(current - 1)}
            onSubmit={handleSubmit}
            contractDate={dayjs().format("DD/MM/YYYY")}
            startDate={form.getFieldValue("startDate")?.format("DD/MM/YYYY")}
            endDate={(() => {
              const start = form.getFieldValue("startDate");
              const duration = form.getFieldValue("durationMonths");
              if (start && duration) {
                return start
                  .clone()
                  .add(duration, "months")
                  .format("DD/MM/YYYY");
              }
              return "";
            })()}
            deposit={Number(form.getFieldValue("depositAmount"))}
            paymentDueDay={form.getFieldValue("paymentDueDay")}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-0 py-4 sm:py-6">
      <div className="text-center mb-6 sm:mb-10">
        <h1
          className="text-2xl sm:text-4xl font-bold text-[#0f2240]"
          style={{ fontFamily: "'Arial', sans-serif" }}
        >
          Tạo Hợp Đồng Thuê Nhà
        </h1>
        <p
          className="text-gray-600 mt-2 text-sm sm:text-base"
          style={{ fontFamily: "'Arial', sans-serif" }}
        >
          Quản lý nhà trọ — Điền thông tin theo từng bước
        </p>
      </div>

      <Flex vertical gap={32}>
        <Steps
          type="navigation"
          current={current}
          items={items}
          onChange={onChange}
        />

        <Form form={form} layout="vertical" preserve={true}>
          <div className="mt-3 bg-white p-4 sm:p-8 rounded-lg shadow-sm border border-gray-200">
            {renderStep()}
          </div>
        </Form>
      </Flex>
    </div>
  );
};
