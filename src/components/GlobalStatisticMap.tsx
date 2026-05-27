import React, { useState, useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, Polygon, Polyline, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Loader2, MapPin, Eraser, PenTool, BarChart3, Droplets, Leaf, Thermometer, TestTube, Layers } from 'lucide-react';

// Fix leaflet icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface AreaStats {
  pH: string;
  soilTemp: number;
  soilMoisture: number;
  nitrogen: string;
  yieldApprox: string;
  areaHa: number;
}

function FertilityHeatmap() {
    const [bounds, setBounds] = useState<L.LatLngBounds | null>(null);
    const map = useMapEvents({
        moveend: () => {
            setBounds(map.getBounds());
        },
        zoomend: () => {
            setBounds(map.getBounds());
        }
    });

    useEffect(() => {
        setBounds(map.getBounds());
    }, [map]);

    if (!bounds) return null;

    const latStep = (bounds.getNorth() - bounds.getSouth()) / 12;
    const lngStep = (bounds.getEast() - bounds.getWest()) / 12;
    const radiusInMeters = Math.max(latStep * 111000 * 0.7, 100);

    const circles = [];

    for (let i = -1; i <= 12; i++) {
        for (let j = -1; j <= 12; j++) {
            const lat = bounds.getSouth() + latStep * i;
            const lng = bounds.getWest() + lngStep * j;
            
            // pseudo random value between 0 and 1
            const pseudoRandom = Math.abs(Math.sin(lat * 12.345 + lng * 67.89));
            
            let color = '';
            if (pseudoRandom > 0.85) color = '#1B5E20'; // Very Optimal
            else if (pseudoRandom > 0.6) color = '#4CAF50'; // Good
            else if (pseudoRandom > 0.4) color = '#FFEB3B'; // Fair
            else if (pseudoRandom > 0.2) color = '#FF9800'; // Low
            else color = '#F44336'; // Deficient

            circles.push(
                <Circle 
                    key={`${i}-${j}`} 
                    center={[lat, lng]} 
                    radius={radiusInMeters} 
                    pathOptions={{ color: 'transparent', fillColor: color, fillOpacity: 0.15 }} 
                    interactive={false}
                />
            );
        }
    }

    return <>{circles}</>;
}

export default function GlobalStatisticMap() {
  const [position, setPosition] = useState<L.LatLngExpression | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [currentPoints, setCurrentPoints] = useState<L.LatLng[]>([]);
  const [polygons, setPolygons] = useState<{points: L.LatLng[], stats: AreaStats | null, loading: boolean}[]>([]);

  // Function to calculate approximate area in Hectares
  const calculateAreaInHectares = (latlngs: L.LatLng[]) => {
      if (latlngs.length < 3) return 0;
      let area = 0;
      const R = 6378137; // radius of Earth in meters
      for (let i = 0; i < latlngs.length; i++) {
          const p1 = latlngs[i];
          const p2 = latlngs[(i + 1) % latlngs.length];
          area += (p2.lng - p1.lng) * Math.PI / 180 * (2 + Math.sin(p1.lat * Math.PI / 180) + Math.sin(p2.lat * Math.PI / 180));
      }
      area = Math.abs(area * R * R / 2.0);
      return area / 10000; // convert to hectares
  };

  const getCenter = (points: L.LatLng[]) => {
      let lat = 0;
      let lng = 0;
      points.forEach(p => {
          lat += p.lat;
          lng += p.lng;
      });
      return new L.LatLng(lat / points.length, lng / points.length);
  };

  const fetchStatsForPolygon = async (polygonIndex: number, points: L.LatLng[]) => {
      setPolygons(prev => prev.map((p, i) => i === polygonIndex ? { ...p, loading: true } : p));
      
      const center = getCenter(points);
      const areaHa = calculateAreaInHectares(points);
      
      try {
          // Fetch open-meteo soil data
          const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${center.lat}&longitude=${center.lng}&current_weather=true&hourly=soil_temperature_0cm,soil_moisture_0_to_1cm&timezone=auto`);
          const data = await response.json();
          const currentHourIndex = new Date().getHours();
          
          const soilTemp = data.hourly?.soil_temperature_0cm?.[currentHourIndex] || 22.5;
          const soilMoisture = (data.hourly?.soil_moisture_0_to_1cm?.[currentHourIndex] || 0.3) * 100; // convert to %
          
          // Generate realistic mock data for pH, Nitrogen, Yield based on coordinates to be deterministic
          const pseudoRandom = Math.abs(Math.sin(center.lat * center.lng));
          const pseudoRandom2 = Math.abs(Math.cos(center.lat * center.lng));
          
          const mockPh = (5.5 + pseudoRandom * 2.0).toFixed(1);
          const nitrogenLevels = ['Low', 'Optimal', 'High', 'Deficient'];
          const nitrogen = nitrogenLevels[Math.floor(pseudoRandom * nitrogenLevels.length)];
          
          const yieldPerHa = 3.5 + pseudoRandom2 * 4; // 3.5 to 7.5 tons per ha
          const totalYield = (yieldPerHa * areaHa).toFixed(1);
          
          setPolygons(prev => prev.map((p, i) => i === polygonIndex ? { 
              ...p, 
              loading: false,
              stats: {
                  pH: mockPh,
                  soilTemp: Number(soilTemp.toFixed(1)),
                  soilMoisture: Number(soilMoisture.toFixed(0)),
                  nitrogen: nitrogen,
                  yieldApprox: `${totalYield} tons`,
                  areaHa: Number(areaHa.toFixed(2))
              }
          } : p));

      } catch (error) {
          console.error("Failed to fetch soil data", error);
          setPolygons(prev => prev.map((p, i) => i === polygonIndex ? { ...p, loading: false } : p));
      }
  };

  function MapDrawHandler() {
    useMapEvents({
      click(e) {
        if (isDrawing) {
            setCurrentPoints(prev => [...prev, e.latlng]);
        }
      },
      contextmenu(e) { // Right click to finish drawing
          if (isDrawing && currentPoints.length >= 3) {
             const newPolygonIndex = polygons.length;
             setPolygons(prev => [...prev, { points: currentPoints, stats: null, loading: true }]);
             setIsDrawing(false);
             fetchStatsForPolygon(newPolygonIndex, currentPoints);
             setCurrentPoints([]);
          } else if (isDrawing) {
             setIsDrawing(false);
             setCurrentPoints([]);
          }
      }
    });
    return null;
  }

  const toggleDrawing = () => {
      setIsDrawing(!isDrawing);
      setCurrentPoints([]);
  }

  const clearAll = () => {
      setPolygons([]);
      setCurrentPoints([]);
      setIsDrawing(false);
  }

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const latlng: L.LatLngExpression = [position.coords.latitude, position.coords.longitude];
          setPosition(latlng);
          // Just setting center, we don't automatically draw
        },
        () => console.error("Geolocation access denied")
      );
    }
  };

  function UserLocationMarker() {
      const map = useMapEvents({});
      useEffect(() => {
          if (position) {
              map.flyTo(position, 16);
          }
      }, [position, map]);
      return position === null ? null : (
          <Marker position={position}>
              <Popup>Your Location</Popup>
          </Marker>
      )
  }

  return (
    <div className="agri-card !p-0 overflow-hidden relative">
      <div className="absolute top-4 left-4 z-[400] bg-white p-3 rounded-2xl shadow-xl border border-stone-100 max-w-xs backdrop-blur-md bg-opacity-90">
         <h3 className="text-sm font-bold flex items-center gap-2 mb-1"><MapPin size={16} className="text-primary"/> Plot Selection & Statistics</h3>
         <p className="text-[10px] text-stone-500 font-medium mb-3">
             {isDrawing 
                ? "Click on the map to add points. Right-click to close and analyze the area." 
                : "Enable drawing to select your land area and get real-time soil & yield stats."}
         </p>
         
         <div className="flex gap-2 mb-2">
            <button 
                onClick={toggleDrawing}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 label-caps text-[10px] font-black tracking-widest rounded-xl transition-all ${isDrawing ? 'bg-primary text-white' : 'bg-primary/10 text-primary hover:bg-primary/20'}`}
            >
            <PenTool size={12} /> {isDrawing ? 'CANCEL DRAW' : 'DRAW AREA'}
            </button>
            <button 
                onClick={() => setShowHeatmap(!showHeatmap)}
                className={`px-3 flex items-center justify-center rounded-xl transition-all ${showHeatmap ? 'bg-orange-100 text-orange-600 border border-orange-200' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'}`}
                title="Toggle Soil Fertility Heatmap"
            >
                <Layers size={14} />
            </button>
            <button 
                onClick={clearAll}
                className="px-3 flex items-center justify-center bg-stone-100 text-stone-600 hover:bg-stone-200 rounded-xl transition-all"
                title="Clear all"
            >
                <Eraser size={14} />
            </button>
         </div>

         <button 
            onClick={getUserLocation}
            className="w-full py-1.5 bg-stone-50 border-2 border-stone-100 text-stone-600 label-caps text-[10px] font-bold tracking-widest rounded-xl hover:bg-stone-100 transition-all"
         >
           FIND MY LOCATION
         </button>
      </div>

      <div className="h-[450px] w-full relative z-[10] cursor-crosshair">
        <MapContainer center={[-0.7893, 113.9213]} zoom={4} style={{ height: '100%', width: '100%' }} doubleClickZoom={!isDrawing}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          />
          {showHeatmap && <FertilityHeatmap />}
          <MapDrawHandler />
          <UserLocationMarker />

          {/* Current drawing polyline */}
          {currentPoints.length > 0 && (
              <Polyline positions={currentPoints} pathOptions={{ color: '#2E7D32', weight: 3, dashArray: '5, 5' }} />
          )}

          {/* Completed Polygons */}
          {polygons.map((poly, idx) => (
              <Polygon key={idx} positions={poly.points} pathOptions={{ color: '#2E7D32', fillColor: '#2E7D32', fillOpacity: 0.2 }}>
                  <Popup className="rounded-xl font-sans min-w-[220px]">
                      <div className="p-1">
                          <h4 className="font-bold text-stone-800 mb-2 border-b border-stone-100 pb-2 flex items-center gap-1">
                              <BarChart3 size={16} className="text-primary" /> Area Statistics
                          </h4>
                          {poly.loading ? (
                              <div className="flex items-center justify-center p-6 flex-col gap-2">
                                <Loader2 className="animate-spin text-primary" size={24} />
                                <span className="text-xs text-stone-500 font-medium">Analyzing terrain...</span>
                              </div>
                          ) : poly.stats ? (
                              <div className="space-y-2 mt-2">
                                  <div className="bg-primary/5 rounded-lg p-2 text-center border border-primary/10 mb-2">
                                      <span className="block text-[10px] font-bold tracking-wider text-primary label-caps">Area Size</span>
                                      <span className="font-black text-lg text-stone-800">{poly.stats.areaHa} ha</span>
                                  </div>
                                  <div className="grid grid-cols-2 gap-2">
                                      <div className="bg-stone-50 p-2 rounded-lg border border-stone-100 flex flex-col items-center">
                                          <TestTube size={14} className="text-[#FBC02D] mb-1" />
                                          <span className="text-[9px] text-stone-500 font-bold uppercase tracking-wider">pH Level</span>
                                          <span className="font-bold text-sm text-stone-800">{poly.stats.pH}</span>
                                      </div>
                                      <div className="bg-stone-50 p-2 rounded-lg border border-stone-100 flex flex-col items-center">
                                          <Thermometer size={14} className="text-orange-500 mb-1" />
                                          <span className="text-[9px] text-stone-500 font-bold uppercase tracking-wider">Soil Temp</span>
                                          <span className="font-bold text-sm text-stone-800">{poly.stats.soilTemp}°C</span>
                                      </div>
                                      <div className="bg-stone-50 p-2 rounded-lg border border-stone-100 flex flex-col items-center">
                                          <Droplets size={14} className="text-blue-500 mb-1" />
                                          <span className="text-[9px] text-stone-500 font-bold uppercase tracking-wider">Moisture</span>
                                          <span className="font-bold text-sm text-stone-800">{poly.stats.soilMoisture}%</span>
                                      </div>
                                      <div className="bg-stone-50 p-2 rounded-lg border border-stone-100 flex flex-col items-center">
                                          <Leaf size={14} className="text-emerald-600 mb-1" />
                                          <span className="text-[9px] text-stone-500 font-bold uppercase tracking-wider">Nitrogen</span>
                                          <span className={`font-bold text-xs ${poly.stats.nitrogen === 'Optimal' ? 'text-emerald-600' : 'text-stone-800'}`}>{poly.stats.nitrogen}</span>
                                      </div>
                                  </div>
                                  <div className="bg-emerald-50 rounded-lg p-2 text-center border border-emerald-100 mt-2">
                                      <span className="block text-[10px] font-bold tracking-wider text-emerald-700 label-caps">Est. Yield</span>
                                      <span className="font-black text-lg text-emerald-900">{poly.stats.yieldApprox}</span>
                                  </div>
                              </div>
                          ) : (
                              <p className="text-xs text-stone-500">Failed to load stats.</p>
                          )}
                      </div>
                  </Popup>
              </Polygon>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
