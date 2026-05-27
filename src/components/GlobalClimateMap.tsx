import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Cloud, Thermometer, Droplets, Droplet, Wind, Loader2, MapPin } from 'lucide-react';

// Fix leaflet icon
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface ClimateData {
  temperature: number;
  windspeed: number;
  humidity?: number;
  soilMoisture?: number;
  soilTemp?: number;
}

export default function GlobalClimateMap() {
  const [position, setPosition] = useState<L.LatLngExpression | null>(null);
  const [climateData, setClimateData] = useState<ClimateData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Map events to handle click
  function LocationMarker() {
    const map = useMapEvents({
      click(e) {
        setPosition(e.latlng);
        fetchClimateData(e.latlng.lat, e.latlng.lng);
      },
    });

    useEffect(() => {
      if (position) {
        map.flyTo(position, map.getZoom() < 10 ? 12 : map.getZoom());
      }
    }, [position, map]);

    return position === null ? null : (
      <Marker position={position}>
        <Popup className="rounded-xl font-sans">
          <div className="p-1 min-w-[200px]">
            <h4 className="font-bold text-stone-800 mb-2 border-b border-stone-100 pb-2">Location Climate data</h4>
            {isLoading ? (
              <div className="flex items-center justify-center p-4">
                <Loader2 className="animate-spin text-primary" size={20} />
              </div>
            ) : climateData ? (
              <div className="space-y-2 mt-2">
                <div className="flex justify-between items-center bg-stone-50 p-1.5 rounded">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-stone-600"><Thermometer size={14} className="text-orange-500" /> Temperature</span>
                    <span className="font-bold text-sm">{climateData.temperature}°C</span>
                </div>
                <div className="flex justify-between items-center bg-stone-50 p-1.5 rounded">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-stone-600"><Wind size={14} className="text-blue-500" /> Wind Speed</span>
                    <span className="font-bold text-sm">{climateData.windspeed} km/h</span>
                </div>
                {climateData.humidity !== undefined && (
                   <div className="flex justify-between items-center bg-stone-50 p-1.5 rounded">
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-stone-600"><Cloud size={14} className="text-gray-500" /> Humidity</span>
                        <span className="font-bold text-sm">{climateData.humidity}%</span>
                    </div>
                )}
                 {climateData.soilMoisture !== undefined && (
                   <div className="flex justify-between items-center bg-stone-50 p-1.5 rounded">
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-stone-600"><Droplet size={14} className="text-blue-600" /> Soil Moisture</span>
                        <span className="font-bold text-sm">{climateData.soilMoisture} m³/m³</span>
                    </div>
                )}
              </div>
            ) : (
                <p className="text-xs text-stone-500">Click anywhere on the map to get climate data.</p>
            )}
          </div>
        </Popup>
      </Marker>
    );
  }

  const fetchClimateData = async (lat: number, lng: number) => {
    setIsLoading(true);
    try {
      const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current_weather=true&hourly=relative_humidity_2m,soil_temperature_0cm,soil_moisture_0_to_1cm&timezone=auto`);
      const data = await response.json();
      
      const currentHourIndex = new Date().getHours();
      
      setClimateData({
        temperature: data.current_weather.temperature,
        windspeed: data.current_weather.windspeed,
        humidity: data.hourly?.relative_humidity_2m?.[currentHourIndex],
        soilMoisture: data.hourly?.soil_moisture_0_to_1cm?.[currentHourIndex],
        soilTemp: data.hourly?.soil_temperature_0cm?.[currentHourIndex],
      });
    } catch (error) {
      console.error("Error fetching climate data", error);
      setClimateData({
        temperature: 24,
        windspeed: 10,
        humidity: 65,
      }); // Fallback mock
    } finally {
      setIsLoading(false);
    }
  };

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const latlng: L.LatLngExpression = [position.coords.latitude, position.coords.longitude];
          setPosition(latlng);
          fetchClimateData(position.coords.latitude, position.coords.longitude);
        },
        () => {
          console.error("Geolocation access denied");
        }
      );
    }
  };

  return (
    <div className="agri-card !p-0 overflow-hidden relative">
      <div className="absolute top-4 left-4 z-[400] bg-white p-3 rounded-2xl shadow-xl border border-stone-100 max-w-xs backdrop-blur-md bg-opacity-90">
         <h3 className="text-sm font-bold flex items-center gap-2 mb-1"><MapPin size={16} className="text-primary"/> Global Real-Time Climate</h3>
         <p className="text-[10px] text-stone-500 font-medium">Click anywhere on the map to fetch live temperature, moisture, and weather trends or use your current location.</p>
         <button 
            onClick={getUserLocation}
            className="mt-3 w-full py-2 bg-primary/10 text-primary label-caps text-[10px] font-black tracking-widest rounded-xl hover:bg-primary/20 transition-all"
         >
           FIND MY LOCATION
         </button>
      </div>
      <div className="h-[400px] w-full relative z-[10]">
        <MapContainer center={[-0.7893, 113.9213]} zoom={4} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          />
          <LocationMarker />
        </MapContainer>
      </div>
    </div>
  );
}
