import React from 'react';
import { GeoCoordinates } from '../types';

interface HeroMapProps {
  coordinates: GeoCoordinates | null;
  loading: boolean;
  onLocate: () => void;
  error?: string | null;
}

export const HeroMap: React.FC<HeroMapProps> = ({ coordinates, loading, onLocate, error }) => {
  return (
    <div className="w-full bg-white rounded-xl shadow-md overflow-hidden mb-6 border border-slate-200">
      <div className="bg-slate-100 h-48 sm:h-64 flex flex-col items-center justify-center relative p-4 text-center">
        {coordinates ? (
           <div className="space-y-3">
             <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto animate-bounce">
                <i className="fa-solid fa-map-pin text-3xl"></i>
             </div>
             <div>
                <p className="text-black font-bold text-lg">ระบุพิกัดแล้ว</p>
                <p className="text-slate-600 font-mono text-sm">
                  {coordinates.latitude.toFixed(6)}, {coordinates.longitude.toFixed(6)}
                </p>
             </div>
             <a 
               href={`https://www.google.com/maps?q=${coordinates.latitude},${coordinates.longitude}`}
               target="_blank"
               rel="noreferrer"
               className="inline-block text-xs text-blue-500 underline"
             >
               ตรวจสอบบน Google Maps
             </a>
           </div>
        ) : (
          <div className="space-y-3">
            <div className="text-slate-400">
              <i className="fa-solid fa-satellite-dish text-4xl"></i>
            </div>
            <p className="text-slate-500 text-sm">ยังไม่ได้ระบุตำแหน่ง</p>
          </div>
        )}

        {/* Overlay Button */}
        {!coordinates && (
           <button
           onClick={onLocate}
           disabled={loading}
           className={`mt-4 px-6 py-3 rounded-full font-bold shadow-lg transition-all transform active:scale-95 flex items-center gap-2
             ${loading 
               ? 'bg-slate-300 text-slate-500 cursor-not-allowed' 
               : 'bg-blue-600 hover:bg-blue-700 text-white animate-pulse'}
           `}
         >
           {loading ? (
             <><i className="fa-solid fa-circle-notch fa-spin"></i> กำลังค้นหา...</>
           ) : (
             <><i className="fa-solid fa-location-crosshairs"></i> กดเพื่อระบุตำแหน่งปัจจุบัน</>
           )}
         </button>
        )}
      </div>
      
      {error && (
        <div className="bg-red-50 text-red-600 p-3 text-sm text-center border-t border-red-100">
          <i className="fa-solid fa-circle-exclamation mr-1"></i> {error}
        </div>
      )}
      
      {coordinates && (
        <button 
          onClick={onLocate}
          className="w-full py-2 text-sm text-slate-500 hover:bg-slate-50 border-t border-slate-200 transition-colors"
        >
          <i className="fa-solid fa-rotate-right mr-1"></i> อัพเดทตำแหน่งใหม่
        </button>
      )}
    </div>
  );
};