import React, { useState } from 'react';
import { GeoCoordinates, PriorityLevel, RescueRequest } from '../types';
import { HeroMap } from './HeroMap';

interface RescueFormProps {
  onSubmit: (request: RescueRequest) => void;
}

export const RescueForm: React.FC<RescueFormProps> = ({ onSubmit }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<PriorityLevel>(PriorityLevel.HIGH);
  const [coordinates, setCoordinates] = useState<GeoCoordinates | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [loadingGeo, setLoadingGeo] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleLocate = () => {
    setLoadingGeo(true);
    setGeoError(null);

    if (!navigator.geolocation) {
      setGeoError("Browser does not support geolocation");
      setLoadingGeo(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoordinates({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
        setLoadingGeo(false);
      },
      (error) => {
        setLoadingGeo(false);
        switch(error.code) {
            case error.PERMISSION_DENIED:
                setGeoError("กรุณาอนุญาตให้เข้าถึงตำแหน่ง (Allow Location)");
                break;
            case error.POSITION_UNAVAILABLE:
                setGeoError("ไม่สามารถระบุตำแหน่งได้");
                break;
            case error.TIMEOUT:
                setGeoError("หมดเวลาการเชื่อมต่อ");
                break;
            default:
                setGeoError("เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ");
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!coordinates) {
        setGeoError("จำเป็นต้องระบุตำแหน่งก่อนส่งข้อมูล");
        return;
    }
    setSubmitting(true);

    // Simulate network delay for better UX
    await new Promise(resolve => setTimeout(resolve, 800));

    const newRequest: RescueRequest = {
      id: crypto.randomUUID(),
      name,
      phone,
      address,
      description,
      coordinates,
      timestamp: Date.now(),
      // Use selected priority instead of default
      aiPriority: priority,
      aiSummary: 'รอการตรวจสอบ',
      aiNeeds: [],
      status: 'OPEN'
    };

    onSubmit(newRequest);
    setSubmitting(false);
  };

  return (
    <div className="max-w-md mx-auto">
      <h2 className="text-2xl font-bold mb-4 text-black flex items-center gap-2">
        <span className="bg-red-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">1</span>
        ขอความช่วยเหลือ
      </h2>
      
      <HeroMap 
        coordinates={coordinates} 
        loading={loadingGeo} 
        onLocate={handleLocate}
        error={geoError}
      />

      <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded-xl shadow-md border border-slate-200">
        <div>
          <label className="block text-sm font-medium text-black mb-1">ชื่อ - นามสกุล</label>
          <input
            required
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition text-black"
            placeholder="เช่น สมชาย ใจดี"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-black mb-1">เบอร์โทรศัพท์ติดต่อ</label>
          <input
            required
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition text-black"
            placeholder="เช่น 081-234-5678"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-black mb-1">ที่อยู่ / จุดสังเกต</label>
          <textarea
            required
            rows={2}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition text-black"
            placeholder="เช่น บ้านเลขที่ 123 หมู่ 4 ซอยวัด..., หลังคาบ้านสีแดง"
          />
        </div>

        <div>
           <label className="block text-sm font-medium text-black mb-1">ระดับความเร่งด่วน</label>
           <div className="relative">
             <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition appearance-none bg-white text-black"
             >
                <option value={PriorityLevel.CRITICAL}>🔴 วิกฤต (อันตรายถึงชีวิต / เจ็บป่วย)</option>
                <option value={PriorityLevel.HIGH}>🟠 เร่งด่วน (ติดค้าง / ขาดอาหาร)</option>
                <option value={PriorityLevel.MEDIUM}>🟡 ปานกลาง (ทรัพย์สินเสียหาย)</option>
                <option value={PriorityLevel.LOW}>🔵 ทั่วไป (แจ้งข่าวสาร)</option>
             </select>
             <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-black">
                <i className="fa-solid fa-chevron-down text-xs"></i>
             </div>
           </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-black mb-1">สถานการณ์ / ความต้องการ</label>
          <textarea
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition text-black"
            placeholder="เช่น น้ำท่วมชั้น 1, มีผู้ป่วยติดเตียง, ต้องการอาหารและน้ำดื่ม"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || !coordinates}
          className={`w-full py-3 rounded-lg font-bold text-white shadow-md transition-all
            ${submitting || !coordinates
              ? 'bg-slate-400 cursor-not-allowed' 
              : 'bg-red-600 hover:bg-red-700 active:scale-95'}
          `}
        >
          {submitting ? (
             <><i className="fa-solid fa-circle-notch fa-spin mr-2"></i> กำลังส่งข้อมูล...</>
          ) : (
             <><i className="fa-solid fa-paper-plane mr-2"></i> ส่งคำขอความช่วยเหลือ</>
          )}
        </button>
      </form>
    </div>
  );
};