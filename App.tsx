import React, { useState, useEffect } from 'react';
import { RescueForm } from './components/RescueForm';
import { RescueList } from './components/RescueList';
import { RescueMap } from './components/RescueMap';
import { RescueRequest, PriorityLevel, GeoCoordinates } from './types';

// Mock Data for Demo Purposes
const MOCK_REQUESTS: RescueRequest[] = [
  {
    id: 'm1',
    name: 'ลุงพล ป้าแต๋น',
    phone: '089-999-8888',
    address: 'บ้านเลขที่ 99 หมู่ 2 ต.เขารูปช้าง (หลังวัด)',
    description: 'น้ำท่วมสูงถึงชั้น 2 แล้ว ไม่มีอาหารทานมา 1 วัน มีผู้สูงอายุ',
    coordinates: { latitude: 7.008, longitude: 100.474 }, // Approximate Songkhla coords
    timestamp: Date.now() - 3600000,
    aiPriority: PriorityLevel.HIGH,
    aiSummary: 'น้ำท่วมสูง/ขาดแคลนอาหาร',
    aiNeeds: ['อาหาร', 'เรือ'],
    status: 'OPEN'
  },
  {
    id: 'm2',
    name: 'สมศรี มณีเด้ง',
    phone: '081-111-2222',
    address: 'ร้านของชำเจ๊ศรี ปากซอย 5',
    description: 'คุณยายลื่นล้ม หัวแตก เลือดไหลไม่หยุด ต้องการรถพยาบาลด่วน',
    coordinates: { latitude: 7.005, longitude: 100.478 },
    timestamp: Date.now() - 1800000,
    aiPriority: PriorityLevel.CRITICAL,
    aiSummary: 'อุบัติเหตุ/ต้องการแพทย์ด่วน',
    aiNeeds: ['รถพยาบาล', 'ปฐมพยาบาล'],
    status: 'OPEN'
  },
  {
      id: 'm3',
      name: 'ร้านค้าเจ๊พร',
      phone: '082-333-4444',
      address: 'ตลาดสดเทศบาล แผงที่ 12',
      description: 'น้ำเริ่มเข้าบ้าน ต้องการกระสอบทราย',
      coordinates: { latitude: 7.012, longitude: 100.465 },
      timestamp: Date.now() - 7200000,
      aiPriority: PriorityLevel.MEDIUM,
      aiSummary: 'น้ำเข้าบ้าน/ต้องการกระสอบทราย',
      aiNeeds: ['กระสอบทราย'],
      status: 'OPEN'
  }
];

const App: React.FC = () => {
  const [mode, setMode] = useState<'VICTIM' | 'RESCUER'>('RESCUER');
  const [rescuerView, setRescuerView] = useState<'MAP' | 'LIST'>('MAP');
  const [requests, setRequests] = useState<RescueRequest[]>([]);
  const [myRequest, setMyRequest] = useState<RescueRequest | null>(null);

  // Load initial data and local storage
  useEffect(() => {
    const savedMyRequest = localStorage.getItem('myRescueRequest');
    if (savedMyRequest) {
      setMyRequest(JSON.parse(savedMyRequest));
    }
    
    // Simulate fetching data from a backend
    setRequests([...MOCK_REQUESTS]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRescueSubmit = (request: RescueRequest) => {
    // Save locally
    localStorage.setItem('myRescueRequest', JSON.stringify(request));
    setMyRequest(request);
    
    // Update "Global" list (Mocking network push)
    setRequests(prev => [request, ...prev]);
    
    // Alert (Mocking success)
    alert("ส่งข้อมูลสำเร็จ! เจ้าหน้าที่ได้รับพิกัดของคุณแล้ว");
  };

  const handleClearRequest = () => {
      if(window.confirm("ยืนยันการยกเลิกคำขอความช่วยเหลือ?")) {
          localStorage.removeItem('myRescueRequest');
          setMyRequest(null);
          // In a real app, send delete request to backend
      }
  }

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="bg-blue-900 text-white py-4 shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <i className="fa-solid fa-house-flood-water text-2xl text-yellow-400"></i>
            <div>
                <h1 className="font-bold text-lg leading-tight">Songkhla Rescue</h1>
                <p className="text-xs text-blue-200">ศูนย์ช่วยเหลือผู้ประสบภัยน้ำท่วมสงขลา</p>
            </div>
          </div>
        </div>
      </header>

      {/* Warning Banner */}
      <div className="bg-urgent text-white text-center py-2 text-sm font-medium px-4">
        <i className="fa-solid fa-triangle-exclamation mr-1"></i> สายด่วนฉุกเฉิน: 1784 (ปภ.) หรือ 1669 (แพทย์)
      </div>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {mode === 'VICTIM' ? (
          <div className="animate-fade-in">
            {myRequest ? (
               <div className="max-w-md mx-auto bg-white rounded-xl shadow-lg border border-green-200 p-6 text-center">
                 <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">
                    <i className="fa-solid fa-check"></i>
                 </div>
                 <h2 className="text-xl font-bold text-black mb-2">ส่งคำขอแล้ว</h2>
                 <p className="text-black mb-6">เจ้าหน้าที่กำลังตรวจสอบพิกัดของคุณ<br/>กรุณารอการติดต่อกลับและประหยัดแบตเตอรี่</p>
                 
                 <div className="bg-slate-50 rounded-lg p-4 text-left mb-6 text-sm">
                    <p className="text-black"><strong>ชื่อ:</strong> {myRequest.name}</p>
                    <p className="text-black"><strong>ที่อยู่:</strong> {myRequest.address || '-'}</p>
                    <p className="text-black"><strong>สถานะ:</strong> <span className="font-bold text-blue-600">{myRequest.aiSummary}</span></p>
                    <p className="mt-2 text-black italic">"{myRequest.description}"</p>
                 </div>

                 <button 
                   onClick={handleClearRequest}
                   className="text-red-500 text-sm underline hover:text-red-700"
                 >
                   ยกเลิกคำขอ / ฉันปลอดภัยแล้ว
                 </button>
               </div>
            ) : (
                <RescueForm onSubmit={handleRescueSubmit} />
            )}
          </div>
        ) : (
          <div className="animate-fade-in">
             <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-black">แผนที่จุดขอความช่วยเหลือ</h2>
                
                {/* View Toggle */}
                <div className="bg-slate-200 p-1 rounded-lg flex text-sm">
                  <button 
                    onClick={() => setRescuerView('MAP')}
                    className={`px-3 py-1.5 rounded-md flex items-center gap-2 transition-all ${rescuerView === 'MAP' ? 'bg-white text-blue-600 shadow-sm font-bold' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    <i className="fa-solid fa-map"></i> แผนที่
                  </button>
                  <button 
                    onClick={() => setRescuerView('LIST')}
                    className={`px-3 py-1.5 rounded-md flex items-center gap-2 transition-all ${rescuerView === 'LIST' ? 'bg-white text-blue-600 shadow-sm font-bold' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    <i className="fa-solid fa-list-ul"></i> รายการ
                  </button>
                </div>
             </div>
             
             {rescuerView === 'MAP' ? (
                <RescueMap requests={requests} />
             ) : (
                <RescueList requests={requests} />
             )}
          </div>
        )}
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 py-2 px-4 flex justify-around shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] z-[500] safe-area-pb">
        <button
          onClick={() => setMode('RESCUER')}
          className={`flex flex-col items-center p-2 rounded-xl flex-1 max-w-[150px] transition-all
            ${mode === 'RESCUER' ? 'text-blue-600 bg-blue-50' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <i className="fa-solid fa-map-location-dot text-xl mb-1"></i>
          <span className="text-xs font-bold">ดูจุดช่วยเหลือ</span>
        </button>
        
        <div className="w-px bg-slate-200 mx-2"></div>

        <button
          onClick={() => setMode('VICTIM')}
          className={`flex flex-col items-center p-2 rounded-xl flex-1 max-w-[150px] transition-all
            ${mode === 'VICTIM' ? 'text-red-600 bg-red-50' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <i className="fa-solid fa-hand-holding-heart text-xl mb-1"></i>
          <span className="text-xs font-bold">แจ้งเหตุ</span>
        </button>
      </nav>
      
      <style>{`
        .safe-area-pb {
            padding-bottom: env(safe-area-inset-bottom, 20px);
        }
        @keyframes fade-in {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
            animation: fade-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;