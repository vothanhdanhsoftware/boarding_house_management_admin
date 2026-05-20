import React, { useState, useCallback } from 'react';



// ==================== TYPES ====================
interface Room {
  id: string;
  name: string;
  tenant: string;
  phone: string;
  baseRent: number;
}

interface ExtraService {
  id: string;
  name: string;
  price: number;
  unit: string;
  icon: string;
}

interface ExtraFee {
  name: string;
  amount: number;
}

interface Invoice {
  id: string;
  roomId: string;
  monthYear: string;
  electricOld: number;
  electricNew: number;
  electricUsage: number;
  electricCost: number;
  waterOld: number;
  waterNew: number;
  waterUsage: number;
  waterCost: number;
  selectedServices: string[];
  selectedServicesTotal: number;
  extraFees: ExtraFee[];
  extraFeesTotal: number;
  baseRent: number;
  total: number;
  paidStatus: boolean;
  createdAt: string;
  note: string;
}

interface CreateInvoiceData {
  monthYear: string;
  electricOld: number;
  electricNew: number;
  waterOld: number;
  waterNew: number;
  selectedServices: string[];
  extraFees: ExtraFee[];
  note: string;
}

// ==================== CONSTANTS ====================
const ELECTRIC_PRICE = 3800;
const WATER_PRICE = 20000;

const EXTRA_SERVICES: ExtraService[] = [
  { id: "wifi", name: "WiFi", price: 100000, unit: "tháng", icon: "fa-wifi" },
  { id: "garbage", name: "Rác", price: 50000, unit: "tháng", icon: "fa-trash-alt" },
  { id: "parking", name: "Xe máy", price: 100000, unit: "tháng", icon: "fa-motorcycle" },
  { id: "cleaning", name: "Vệ sinh", price: 70000, unit: "tháng", icon: "fa-broom" },
  { id: "aircon", name: "Điều hòa", price: 150000, unit: "tháng", icon: "fa-snowflake" }
];

// Tạo 30 phòng mẫu
const generateRooms = (): Room[] => {
  const rooms: Room[] = [];
  const prefixes = ['A', 'B', 'C', 'D', 'E'];
  for (let i = 1; i <= 30; i++) {
    const prefix = prefixes[Math.floor((i - 1) / 6)];
    const roomNum = ((i - 1) % 6) + 1;
    rooms.push({
      id: `r${i}`,
      name: `Phòng ${prefix}${roomNum.toString().padStart(2, '0')}`,
      tenant: `Khách ${i}`,
      phone: `09${Math.floor(70000000 + i * 1234567)}`,
      baseRent: 1800000 + (i % 5) * 200000
    });
  }
  return rooms;
};

const ROOMS = generateRooms();

// ==================== HELPER FUNCTIONS ====================
const formatVND = (amount: number): string => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
};

const generateId = (): string => {
  return 'inv_' + Date.now() + '_' + Math.random().toString(36).substr(2, 8);
};

const calculateUsage = (oldIndex: number, newIndex: number): number => {
  return Math.max(0, newIndex - oldIndex);
};

// ==================== MAIN APP COMPONENT ====================
export const InvoicePage: React.FC = () => {
  // State
  const [invoicesMap, setInvoicesMap] = useState<Map<string, Invoice[]>>(new Map());
const [currentRoomId, setCurrentRoomId] = useState<string>(ROOMS[0]?.id || '');


  // Form state
  const [monthYear, setMonthYear] = useState(new Date().toISOString().slice(0, 7));
  const [note, setNote] = useState('');
  const [electricOld, setElectricOld] = useState(0);
  const [electricNew, setElectricNew] = useState(0);
  const [waterOld, setWaterOld] = useState(0);
  const [waterNew, setWaterNew] = useState(0);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [extraFees, setExtraFees] = useState<ExtraFee[]>([]);

  // ========== INVOICE CRUD ==========
  const getRoomInvoices = useCallback((roomId: string): Invoice[] => {
    return invoicesMap.get(roomId) || [];
  }, [invoicesMap]);

  const getTotalInvoicesCount = useCallback((): number => {
    let total = 0;
    for (const [, arr] of invoicesMap.entries()) total += arr.length;
    return total;
  }, [invoicesMap]);

  const createInvoice = useCallback((room: Room, data: CreateInvoiceData): Invoice | null => {
    const electricUsage = calculateUsage(data.electricOld, data.electricNew);
    const waterUsage = calculateUsage(data.waterOld, data.waterNew);
    const electricCost = electricUsage * ELECTRIC_PRICE;
    const waterCost = waterUsage * WATER_PRICE;

    const selectedServicesTotal = data.selectedServices.reduce((sum, svId) => {
      const sv = EXTRA_SERVICES.find(s => s.id === svId);
      return sum + (sv ? sv.price : 0);
    }, 0);

    const extraFeesTotal = data.extraFees.reduce((sum, fee) => sum + (fee.amount || 0), 0);
    const total = room.baseRent + electricCost + waterCost + selectedServicesTotal + extraFeesTotal;

    const invoice: Invoice = {
      id: generateId(),
      roomId: room.id,
      monthYear: data.monthYear,
      electricOld: data.electricOld,
      electricNew: data.electricNew,
      electricUsage,
      electricCost,
      waterOld: data.waterOld,
      waterNew: data.waterNew,
      waterUsage,
      waterCost,
      selectedServices: data.selectedServices,
      selectedServicesTotal,
      extraFees: data.extraFees,
      extraFeesTotal,
      baseRent: room.baseRent,
      total,
      paidStatus: false,
      createdAt: new Date().toLocaleString('vi-VN'),
      note: data.note
    };

    setInvoicesMap(prev => {
      const newMap = new Map(prev);
      const list = prev.get(room.id) || [];
      newMap.set(room.id, [...list, invoice]);
      return newMap;
    });

    return invoice;
  }, []);

  const deleteInvoice = useCallback((roomId: string, invoiceId: string) => {
    setInvoicesMap(prev => {
      const newMap = new Map(prev);
      const list = prev.get(roomId) || [];
      newMap.set(roomId, list.filter(inv => inv.id !== invoiceId));
      return newMap;
    });
  }, []);

  const togglePaid = useCallback((roomId: string, invoiceId: string) => {
    setInvoicesMap(prev => {
      const newMap = new Map(prev);
      const list = prev.get(roomId) || [];
      newMap.set(roomId, list.map(inv =>
        inv.id === invoiceId ? { ...inv, paidStatus: !inv.paidStatus } : inv
      ));
      return newMap;
    });
  }, []);

  // ========== FORM HANDLERS ==========
  const handleToggleService = (serviceId: string) => {
    setSelectedServices(prev =>
      prev.includes(serviceId) ? prev.filter(id => id !== serviceId) : [...prev, serviceId]
    );
  };

  const handleAddExtraFee = () => {
    setExtraFees(prev => [...prev, { name: 'Chi phí khác', amount: 0 }]);
  };

  const handleUpdateExtraFee = (index: number, field: keyof ExtraFee, value: string | number) => {
    setExtraFees(prev => prev.map((fee, i) =>
      i === index ? { ...fee, [field]: value } : fee
    ));
  };

  const handleRemoveExtraFee = (index: number) => {
    setExtraFees(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmitInvoice = () => {
    const currentRoom = ROOMS.find(r => r.id === currentRoomId);
    if (!currentRoom) return;
    if (!monthYear) {
      alert("Chọn kỳ hóa đơn");
      return;
    }

    const electricUsageCalc = Math.max(0, electricNew - electricOld);
    const waterUsageCalc = Math.max(0, waterNew - waterOld);
    const servicesTotal = selectedServices.reduce((sum, svId) => {
      const sv = EXTRA_SERVICES.find(s => s.id === svId);
      return sum + (sv ? sv.price : 0);
    }, 0);
    const extraTotal = extraFees.reduce((s, f) => s + f.amount, 0);
    const totalPreview = currentRoom.baseRent + (electricUsageCalc * ELECTRIC_PRICE) + (waterUsageCalc * WATER_PRICE) + servicesTotal + extraTotal;

    if (confirm(`Xác nhận tạo hóa đơn tháng ${monthYear}\nTổng: ${formatVND(totalPreview)}?`)) {
      createInvoice(currentRoom, {
        monthYear,
        electricOld,
        electricNew,
        waterOld,
        waterNew,
        selectedServices,
        extraFees,
        note
      });
      // Reset form
      setElectricOld(0);
      setElectricNew(0);
      setWaterOld(0);
      setWaterNew(0);
      setSelectedServices([]);
      setExtraFees([]);
      setNote('');
    }
  };

  // ========== PDF DOWNLOAD ==========
  // const downloadPDF = (invoice: Invoice, room: Room) => {
  //   const servicesList = (invoice.selectedServices || []).map(sid => {
  //     const sv = EXTRA_SERVICES.find(s => s.id === sid);
  //     return sv ? `<tr><td colspan="2">${sv.name}</td><td class="text-right">${formatVND(sv.price)}</td></tr>` : '';
  //   }).join('');

  //   const extraHtml = invoice.extraFees.map(f => `<tr><td colspan="2">${f.name}</td><td class="text-right">${formatVND(f.amount)}</td></tr>`).join('');

  //   const content = `
  //     <div style="font-family: 'Inter', sans-serif; padding: 30px; max-width: 800px; margin: 0 auto; border: 1px solid #ddd; border-radius: 16px;">
  //       <div style="text-align: center; margin-bottom: 24px;">
  //         <h2 style="color: #1e566e;">HÓA ĐƠN DỊCH VỤ NHÀ TRỌ</h2>
  //         <p style="color: #5f7f9e;">${room.name} - ${room.tenant}</p>
  //       </div>
  //       <table style="width: 100%; margin: 16px 0;">
  //         <tr><td style="padding: 6px 0;"><strong>Kỳ hóa đơn:</strong></td><td>${invoice.monthYear}</td></tr>
  //         <tr><td style="padding: 6px 0;"><strong>Ngày lập:</strong></td><td>${invoice.createdAt}</td></tr>
  //         <tr><td style="padding: 6px 0;"><strong>Tiền phòng:</strong></td><td>${formatVND(invoice.baseRent)}</td></tr>
  //       </table>
  //       <table style="width: 100%; border-top: 1px solid #e2eef5;">
  //         <thead><tr style="background:#f1f5f9;"><th>Dịch vụ</th><th>Chi tiết</th><th style="text-align:right">Thành tiền</th></tr></thead>
  //         <tbody>
  //           <tr><td>Điện</td><td>${invoice.electricUsage} kWh (${invoice.electricOld}→${invoice.electricNew}) × ${formatVND(ELECTRIC_PRICE)}</td><td class="text-right">${formatVND(invoice.electricCost)}</td></tr>
  //           <tr><td>Nước</td><td>${invoice.waterUsage} m³ (${invoice.waterOld}→${invoice.waterNew}) × ${formatVND(WATER_PRICE)}</td><td class="text-right">${formatVND(invoice.waterCost)}</td></tr>
  //           ${servicesList}
  //           ${extraHtml}
  //           <tr style="border-top: 2px solid #e2eef5;"><td colspan="2" style="padding: 12px 0; font-weight: 800;">TỔNG CỘNG</td><td class="text-right" style="font-weight: 800;">${formatVND(invoice.total)}</td></tr>
  //         </tbody>
  //       </table>
  //       <div style="margin-top: 28px; text-align: center; font-size: 0.75rem;">
  //         <p>${invoice.paidStatus ? '✓ Đã thanh toán' : 'Chưa thanh toán'} ${invoice.note ? '· ' + invoice.note : ''}</p>
  //         <p>Cảm ơn quý khách!</p>
  //       </div>
  //     </div>
  //   `;

  //   const opt = {
  //     margin: 0.5,
  //     filename: `HoaDon_${room.name}_${invoice.monthYear}.pdf`,
  //     image: { type: 'jpeg', quality: 0.98 },
  //     html2canvas: { scale: 2 },
  //     jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
  //   };

  // };

  // ========== RENDER FUNCTIONS ==========
const currentRoom = ROOMS.find(r => r.id === currentRoomId);
const currentInvoices = currentRoom ? getRoomInvoices(currentRoom.id) : [];

  const totalInvoices = getTotalInvoicesCount();

  const electricUsage = Math.max(0, electricNew - electricOld);
  const waterUsage = Math.max(0, waterNew - waterOld);
  const servicesTotal = selectedServices.reduce((sum, svId) => {
    const sv = EXTRA_SERVICES.find(s => s.id === svId);
    return sum + (sv ? sv.price : 0);
  }, 0);
  const extraTotal = extraFees.reduce((sum, f) => sum + f.amount, 0);
  const totalPreview = currentRoom ? currentRoom.baseRent + (electricUsage * ELECTRIC_PRICE) + (waterUsage * WATER_PRICE) + servicesTotal + extraTotal : 0;

  return (
    <div className="max-w-[1600px] mx-auto px-4 py-5 md:px-6">
      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-4 mb-6">
        <h1 className="text-2xl md:text-3xl font-extrabold bg-gradient-to-r from-[#1e3a5f] to-[#2c6e8f] bg-clip-text text-transparent">
          <i className="fas fa-file-invoice-dollar mr-2"></i>
          TrọPulse - Quản lý hóa đơn
        </h1>
        <div className="bg-white px-5 py-2 rounded-full flex gap-5 shadow-sm text-sm font-semibold">
          <span><i className="fas fa-door-open mr-1"></i> {ROOMS.length} phòng</span>
          <span><i className="fas fa-receipt mr-1"></i> {totalInvoices} hóa đơn</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-6">
        {/* Cột trái: Danh sách phòng dạng nút lưới */}
        <div className="bg-white rounded-2xl shadow-md overflow-hidden h-fit">
          <div className="px-4 py-4 border-b border-gray-100 font-bold text-gray-700 flex justify-between items-center">
            <span><i className="fas fa-building mr-2"></i> Danh sách phòng</span>
            <span className="text-xs bg-blue-50 px-2 py-1 rounded-full text-blue-600">bấm vào phòng để lập hóa đơn</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 p-4 max-h-[65vh] overflow-y-auto">
            {ROOMS.map(room => {
              const invCount = getRoomInvoices(room.id).length;
              const isActive = currentRoomId === room.id;
              return (
                <div
                  key={room.id}
                  onClick={() => {
                    setCurrentRoomId(room.id);
                    // Reset form khi chuyển phòng
                    setElectricOld(0);
                    setElectricNew(0);
                    setWaterOld(0);
                    setWaterNew(0);
                    setSelectedServices([]);
                    setExtraFees([]);
                    setNote('');
                  }}
                  className={`
                    rounded-2xl p-3 text-center cursor-pointer transition-all
                    ${isActive 
                      ? 'bg-gradient-to-r from-[#1e566e] to-[#2c7da0] text-white shadow-md' 
                      : 'bg-gray-50 border border-gray-200 hover:bg-blue-50 hover:-translate-y-0.5'
                    }
                  `}
                >
                  <div className="font-bold text-sm">{room.name}</div>
                  <div className="text-xs opacity-80 mt-1">{room.tenant.substring(0, 12)}</div>
                  <div className="text-[11px] mt-1.5 opacity-70">
                    <i className="fas fa-receipt mr-1"></i> {invCount}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cột phải: Form + Table */}
        <div className="bg-white rounded-2xl shadow-md overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 bg-gray-50">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <i className="fas fa-plus-circle text-cyan-700"></i> Lập hóa đơn mới
            </h2>
          </div>
          <div className="p-5">
            {currentRoom ? (
              <>
                {/* Thông tin phòng */}
                <div className="bg-gradient-to-r from-blue-50 to-gray-50 rounded-xl p-4 mb-6 flex justify-between flex-wrap border border-gray-100">
                  <div>
                    <strong><i className="fas fa-door-open mr-1 text-cyan-700"></i> {currentRoom.name}</strong> — {currentRoom.tenant}
                  </div>
                  <div>
                    <i className="fas fa-phone mr-1 text-gray-500"></i> {currentRoom.phone} &nbsp;|&nbsp;
                    <i className="fas fa-coins mr-1 text-amber-600"></i> Tiền phòng: {formatVND(currentRoom.baseRent)}
                  </div>
                </div>

                {/* Form nhập liệu */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-600"><i className="fas fa-calendar mr-1"></i> Kỳ hóa đơn</label>
                    <input type="month" value={monthYear} onChange={(e) => setMonthYear(e.target.value)} className="px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-cyan-600" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-600"><i className="fas fa-sticky-note mr-1"></i> Ghi chú</label>
                    <input type="text" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ghi chú" className="px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-cyan-600" />
                  </div>
                </div>

                {/* Điện nước */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-600"><i className="fas fa-bolt mr-1"></i> Điện cũ (kWh)</label>
                    <input type="number" value={electricOld} onChange={(e) => setElectricOld(parseInt(e.target.value) || 0)} step="1" className="px-3 py-2.5 rounded-xl border border-gray-200" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-600"><i className="fas fa-bolt mr-1"></i> Điện mới (kWh)</label>
                    <input type="number" value={electricNew} onChange={(e) => setElectricNew(parseInt(e.target.value) || 0)} step="1" className="px-3 py-2.5 rounded-xl border border-gray-200" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-600"><i className="fas fa-charging-station mr-1"></i> Tiêu thụ</label>
                    <input type="text" value={`${electricUsage} kWh`} readOnly className="px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-600"><i className="fas fa-tint mr-1"></i> Nước cũ (m³)</label>
                    <input type="number" value={waterOld} onChange={(e) => setWaterOld(parseInt(e.target.value) || 0)} step="1" className="px-3 py-2.5 rounded-xl border border-gray-200" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-600"><i className="fas fa-tint mr-1"></i> Nước mới (m³)</label>
                    <input type="number" value={waterNew} onChange={(e) => setWaterNew(parseInt(e.target.value) || 0)} step="1" className="px-3 py-2.5 rounded-xl border border-gray-200" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-600"><i className="fas fa-water mr-1"></i> Tiêu thụ</label>
                    <input type="text" value={`${waterUsage} m³`} readOnly className="px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-50" />
                  </div>
                </div>

                {/* Dịch vụ đi kèm */}
                <div className="bg-gray-50 rounded-xl p-4 mb-5">
                  <div className="font-bold text-sm mb-3 flex items-center gap-2">
                    <i className="fas fa-concierge-bell text-cyan-700"></i> Dịch vụ đi kèm (bấm chọn)
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {EXTRA_SERVICES.map(sv => {
                      const isSelected = selectedServices.includes(sv.id);
                      return (
                        <div
                          key={sv.id}
                          onClick={() => handleToggleService(sv.id)}
                          className={`
                            flex items-center gap-2 px-4 py-2 rounded-full border cursor-pointer transition-all text-sm font-medium
                            ${isSelected 
                              ? 'bg-[#1e566e] border-[#1e566e] text-white' 
                              : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-100'
                            }
                          `}
                        >
                          <i className={`fas ${sv.icon} ${isSelected ? 'text-white' : 'text-cyan-700'}`}></i>
                          {sv.name} - {formatVND(sv.price)}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Chi phí phát sinh */}
                <div className="bg-gray-50 rounded-xl p-4 mb-5">
                  <div className="flex justify-between items-center mb-3">
                    <label className="font-bold text-sm flex items-center gap-2">
                      <i className="fas fa-plus-circle text-cyan-700"></i> Chi phí phát sinh
                    </label>
                    <button
                      type="button"
                      onClick={handleAddExtraFee}
                      className="border border-gray-300 rounded-full px-3 py-1 text-xs font-medium hover:bg-gray-100 transition"
                    >
                      <i className="fas fa-plus mr-1"></i> Thêm
                    </button>
                  </div>
                  <div className="space-y-2">
                    {extraFees.map((fee, idx) => (
                      <div key={idx} className="flex gap-3 items-center">
                        <input
                          type="text"
                          placeholder="Tên khoản"
                          value={fee.name}
                          onChange={(e) => handleUpdateExtraFee(idx, 'name', e.target.value)}
                          className="flex-2 px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-cyan-600"
                        />
                        <input
                          type="number"
                          placeholder="Số tiền"
                          value={fee.amount}
                          onChange={(e) => handleUpdateExtraFee(idx, 'amount', parseInt(e.target.value) || 0)}
                          className="flex-1 px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-cyan-600"
                        />
                        <button
                          onClick={() => handleRemoveExtraFee(idx)}
                          className="bg-red-100 rounded-full p-2 hover:bg-red-200 transition"
                        >
                          <i className="fas fa-trash-alt text-red-600 text-xs"></i>
                        </button>
                      </div>
                    ))}
                    {extraFees.length === 0 && (
                      <div className="text-center text-gray-400 text-sm py-2">
                        Chưa có chi phí phát sinh
                      </div>
                    )}
                  </div>
                </div>

                {/* Nút tạo hóa đơn + Preview */}
                <div className="bg-gray-100 rounded-xl p-3 mb-5 flex justify-between items-center">
                  <span className="text-sm font-semibold">Tổng tiền dự kiến:</span>
                  <span className="text-xl font-bold text-emerald-700">{formatVND(totalPreview)}</span>
                </div>

                <button
                  onClick={handleSubmitInvoice}
                  className="w-full bg-[#1e566e] text-white py-3 rounded-full font-bold flex items-center justify-center gap-2 hover:bg-[#0f3f54] transition-transform hover:-translate-y-0.5 shadow-md"
                >
                  <i className="fas fa-save"></i> Tạo hóa đơn
                </button>

                {/* Bảng danh sách hóa đơn */}
                <div className="mt-6 pt-5 border-t border-gray-100">
                  <h3 className="text-base font-semibold mb-4">
                    <i className="fas fa-table-list mr-2"></i> Danh sách hóa đơn ({currentInvoices.length})
                  </h3>
                  {currentInvoices.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">Chưa có hóa đơn nào</div>
                  ) : (
                    <>
                      <div className="overflow-x-auto rounded-xl">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="bg-gray-50">
                              <th className="p-3 text-left font-bold text-gray-600">Kỳ</th>
                              <th className="p-3 text-left font-bold text-gray-600">Điện</th>
                              <th className="p-3 text-left font-bold text-gray-600">Nước</th>
                              <th className="p-3 text-left font-bold text-gray-600">Dịch vụ</th>
                              <th className="p-3 text-left font-bold text-gray-600">Phát sinh</th>
                              <th className="p-3 text-left font-bold text-gray-600">Tổng</th>
                              <th className="p-3 text-left font-bold text-gray-600">Trạng thái</th>
                              <th className="p-3 text-left font-bold text-gray-600"></th>
                            </tr>
                          </thead>
                          <tbody>
                            {[...currentInvoices].reverse().map(inv => {
                              const servicesNames = (inv.selectedServices || []).map(sid => {
                                const sv = EXTRA_SERVICES.find(s => s.id === sid);
                                return sv ? sv.name : '';
                              }).filter(Boolean).join(', ');
                              const extraStr = inv.extraFees.map(f => `${f.name}: ${formatVND(f.amount)}`).join(', ');
                              return (
                                <tr key={inv.id} className="border-b border-gray-100 hover:bg-gray-50">
                                  <td className="p-3">{inv.monthYear}</td>
                                  <td className="p-3">
                                    {inv.electricUsage} kWh<br />
                                    <span className="text-[11px] text-gray-500">{formatVND(inv.electricCost)}</span>
                                  </td>
                                  <td className="p-3">
                                    {inv.waterUsage} m³<br />
                                    <span className="text-[11px] text-gray-500">{formatVND(inv.waterCost)}</span>
                                  </td>
                                  <td className="p-3 text-[11px]">{servicesNames || '—'}</td>
                                  <td className="p-3 text-[11px]">{extraStr || '—'}</td>
                                  <td className="p-3 font-semibold text-emerald-700">{formatVND(inv.total)}</td>
                                  <td className="p-3">
                                    <span className={`px-2 py-1 rounded-full text-[11px] font-semibold ${inv.paidStatus ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                      {inv.paidStatus ? 'Đã thanh toán' : 'Chưa thanh toán'}
                                    </span>
                                  </td>
                                  <td className="p-3">
                                    <div className="flex gap-2">
                                      <i className="fas fa-download text-gray-500 hover:text-cyan-600 cursor-pointer" onClick={() => {}}></i>
                                      <i className={`fas fa-check-circle cursor-pointer ${inv.paidStatus ? 'text-gray-300' : 'text-green-600 hover:text-green-700'}`} onClick={() => togglePaid(currentRoom.id, inv.id)}></i>
                                      <i className="fas fa-trash-alt text-gray-500 hover:text-red-600 cursor-pointer" onClick={() => deleteInvoice(currentRoom.id, inv.id)}></i>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                      {(() => {
                        let totalUnpaid = 0, totalPaid = 0;
                        currentInvoices.forEach(inv => {
                          if (inv.paidStatus) totalPaid += inv.total;
                          else totalUnpaid += inv.total;
                        });
                        return (
                          <div className="bg-gray-100 rounded-xl px-4 py-3 mt-3 flex justify-end gap-5 text-sm font-semibold">
                            <span>Đã thu: {formatVND(totalPaid)}</span>
                            <span>Chưa thu: {formatVND(totalUnpaid)}</span>
                            <span>Tổng: {formatVND(totalPaid + totalUnpaid)}</span>
                          </div>
                        );
                      })()}
                    </>
                  )}
                </div>
              </>
            ) : (
              <div className="text-center py-16 text-gray-400">
                <i className="fas fa-hand-pointer text-5xl mb-4"></i>
                <p>Chọn một phòng từ danh sách bên trái</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
