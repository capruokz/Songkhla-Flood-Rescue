import React from 'react';
import { PriorityLevel, RescueRequest } from '../types';

interface RescueListProps {
  requests: RescueRequest[];
}

const PriorityBadge: React.FC<{ level: PriorityLevel }> = ({ level }) => {
  const colors = {
    [PriorityLevel.CRITICAL]: 'bg-red-100 text-red-800 border-red-200',
    [PriorityLevel.HIGH]: 'bg-orange-100 text-orange-800 border-orange-200',
    [PriorityLevel.MEDIUM]: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    [PriorityLevel.LOW]: 'bg-slate-100 text-slate-800 border-slate-200',
  };

  const labels = {
    [PriorityLevel.CRITICAL]: 'วิกฤต',
    [PriorityLevel.HIGH]: 'เร่งด่วน',
    [PriorityLevel.MEDIUM]: 'ปานกลาง',
    [PriorityLevel.LOW]: 'ทั่วไป',
  };

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-bold border ${colors[level]}`}>
      {labels[level]}
    </span>
  );
};

export const RescueList: React.FC<RescueListProps> = ({ requests }) => {
  // Sort by priority (Critical first) then timestamp
  const sortedRequests = [...requests].sort((a, b) => {
    const priorityWeight = {
      [PriorityLevel.CRITICAL]: 4,
      [PriorityLevel.HIGH]: 3,
      [PriorityLevel.MEDIUM]: 2,
      [PriorityLevel.LOW]: 1
    };
    if (priorityWeight[a.aiPriority] !== priorityWeight[b.aiPriority]) {
        return priorityWeight[b.aiPriority] - priorityWeight[a.aiPriority];
    }
    return b.timestamp - a.timestamp;
  });

  if (requests.length === 0) {
      return (
          <div className="text-center py-10">
              <div className="text-slate-300 text-6xl mb-4"><i className="fa-solid fa-clipboard-check"></i></div>
              <p className="text-slate-500">ยังไม่มีรายการขอความช่วยเหลือ</p>
          </div>
      )
  }

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-black">รายการขอความช่วยเหลือ ({requests.length})</h2>
          <span className="text-xs text-black bg-white px-2 py-1 rounded border">เรียงตามลำดับความเร่งด่วน</span>
      </div>

      {sortedRequests.map((req) => (
        <div key={req.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
          <div className="p-4">
            <div className="flex justify-between items-start mb-2">
              <div className="flex flex-col">
                  <div className="flex items-center gap-2 mb-1">
                    <PriorityBadge level={req.aiPriority} />
                    <span className="text-xs text-black">
                        {new Date(req.timestamp).toLocaleTimeString('th-TH', {hour: '2-digit', minute:'2-digit'})} น.
                    </span>
                  </div>
                  <h3 className="font-bold text-lg text-black">{req.aiSummary || "คำขอความช่วยเหลือ"}</h3>
              </div>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${req.coordinates?.latitude},${req.coordinates?.longitude}`}
                target="_blank"
                rel="noreferrer"
                className="bg-blue-600 text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-blue-700 transition"
                title="นำทาง"
              >
                <i className="fa-solid fa-location-arrow"></i>
              </a>
            </div>

            <div className="text-sm text-black mb-2">
                <i className="fa-solid fa-map-pin mr-1 text-slate-400"></i> <span className="font-semibold">ที่อยู่:</span> {req.address || "ไม่ระบุที่อยู่"}
            </div>

            <div className="text-sm text-black mb-3 bg-slate-50 p-3 rounded-lg border border-slate-100">
              "{req.description}"
            </div>

            <div className="flex flex-wrap gap-2 mb-3">
              {req.aiNeeds.map((need, idx) => (
                <span key={idx} className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded text-xs border border-blue-100">
                  <i className="fa-solid fa-tag mr-1 opacity-50"></i>{need}
                </span>
              ))}
            </div>

            <div className="flex items-center justify-between text-sm pt-3 border-t border-slate-100">
              <div className="flex items-center text-black">
                <i className="fa-solid fa-user mr-2 text-slate-400"></i> {req.name}
              </div>
              <a href={`tel:${req.phone}`} className="flex items-center font-semibold text-green-600 hover:text-green-700">
                <i className="fa-solid fa-phone mr-2"></i> {req.phone}
              </a>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};