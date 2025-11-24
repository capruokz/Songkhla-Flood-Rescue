import React, { useEffect, useRef } from 'react';
import { PriorityLevel, RescueRequest } from '../types';

interface RescueMapProps {
  requests: RescueRequest[];
}

// Declare Leaflet types globally since we are loading via script tag
declare global {
  interface Window {
    L: any;
  }
}

export const RescueMap: React.FC<RescueMapProps> = ({ requests }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Default center (Songkhla area)
    const map = window.L.map(mapContainerRef.current).setView([7.008, 100.474], 13);

    // Add OpenStreetMap tiles
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update Markers
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    // Clear existing markers
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    const bounds = window.L.latLngBounds([]);

    requests.forEach(req => {
      if (!req.coordinates) return;

      // Custom Icon based on priority
      let colorClass = 'text-blue-600';
      let iconClass = 'fa-circle-info';
      
      if (req.aiPriority === PriorityLevel.CRITICAL) {
        colorClass = 'text-red-600 animate-pulse';
        iconClass = 'fa-suitcase-medical';
      } else if (req.aiPriority === PriorityLevel.HIGH) {
        colorClass = 'text-orange-500';
        iconClass = 'fa-person-praying';
      } else if (req.aiPriority === PriorityLevel.MEDIUM) {
        colorClass = 'text-yellow-500';
        iconClass = 'fa-house-flood-water';
      }

      const customIcon = window.L.divIcon({
        className: 'custom-div-icon',
        html: `<div class="bg-white rounded-full border-2 border-white shadow-lg w-10 h-10 flex items-center justify-center text-xl ${colorClass}">
                 <i class="fa-solid ${iconClass}"></i>
               </div>`,
        iconSize: [40, 40],
        iconAnchor: [20, 40],
        popupAnchor: [0, -40]
      });

      const marker = window.L.marker(
        [req.coordinates.latitude, req.coordinates.longitude],
        { icon: customIcon }
      ).addTo(mapInstanceRef.current);

      // Popup Content
      const popupContent = `
        <div class="font-sans min-w-[200px] max-w-[280px]">
          <div class="flex items-center gap-2 mb-2 pb-2 border-b">
            <span class="font-bold text-sm ${colorClass === 'text-red-600 animate-pulse' ? 'text-red-600' : 'text-black'}">
              ${req.aiSummary || 'ขอความช่วยเหลือ'}
            </span>
          </div>
          <p class="text-xs text-black mb-1"><span class="font-bold">ที่อยู่:</span> ${req.address || '-'}</p>
          <p class="text-sm text-black mb-2 leading-relaxed break-words">${req.description}</p>
          
          <div class="flex flex-wrap gap-1 mb-3">
             ${req.aiNeeds.map((n: string) => 
               `<span class="text-[10px] bg-slate-100 px-1 rounded border text-black">${n}</span>`
             ).join('')}
          </div>

          <div class="flex justify-between items-center pt-1">
             <span class="text-xs text-black">${new Date(req.timestamp).toLocaleTimeString('th-TH', {hour: '2-digit', minute:'2-digit'})} น.</span>
             <a href="https://www.google.com/maps/dir/?api=1&destination=${req.coordinates.latitude},${req.coordinates.longitude}" 
                target="_blank"
                class="bg-blue-600 !text-white text-xs px-3 py-1.5 rounded hover:bg-blue-700 no-underline inline-flex items-center shadow-sm">
                <i class="fa-solid fa-location-arrow mr-1"></i> นำทาง
             </a>
          </div>
        </div>
      `;

      marker.bindPopup(popupContent);
      markersRef.current.push(marker);
      
      bounds.extend([req.coordinates.latitude, req.coordinates.longitude]);
    });

    // Fit bounds if there are markers
    if (markersRef.current.length > 0) {
      mapInstanceRef.current.fitBounds(bounds, { padding: [50, 50] });
    }

  }, [requests]);

  return (
    <div className="relative w-full h-[600px] bg-slate-100 rounded-xl overflow-hidden shadow-md border border-slate-200 z-0">
      <div ref={mapContainerRef} className="w-full h-full" />
      
      {/* Legend Overlay */}
      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur p-2 rounded-lg shadow-lg text-xs space-y-2 border border-slate-200 z-[1000] text-black">
         <div className="flex items-center gap-2">
            <i className="fa-solid fa-suitcase-medical text-red-600"></i> วิกฤต
         </div>
         <div className="flex items-center gap-2">
            <i className="fa-solid fa-person-praying text-orange-500"></i> เร่งด่วน
         </div>
         <div className="flex items-center gap-2">
            <i className="fa-solid fa-house-flood-water text-yellow-500"></i> ปานกลาง
         </div>
      </div>
    </div>
  );
};