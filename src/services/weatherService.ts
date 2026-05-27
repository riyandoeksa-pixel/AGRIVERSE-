export interface WeatherData {
  time: string;
  tempMax: number;
  tempMin: number;
  weatherCode: number;
}

export async function fetch7DayForecast(coordsStr: string): Promise<WeatherData[]> {
  const { lat, lng } = parseCoordinates(coordsStr);
  
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;
  
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Failed to fetch weather data');
  }
  
  const data = await response.json();
  
  return data.daily.time.map((time: string, index: number) => ({
    time,
    tempMax: data.daily.temperature_2m_max[index],
    tempMin: data.daily.temperature_2m_min[index],
    weatherCode: data.daily.weather_code[index]
  }));
}

function parseCoordinates(coordsStr: string): { lat: number, lng: number } {
  // Format: "1.4250° N, 103.7461° E"
  const parts = coordsStr.split(',');
  if (parts.length !== 2) return { lat: 0, lng: 0 };
  
  const latPart = parts[0].trim();
  const lngPart = parts[1].trim();
  
  let lat = parseFloat(latPart);
  if (latPart.includes('S')) lat *= -1;
  
  let lng = parseFloat(lngPart);
  if (lngPart.includes('W')) lng *= -1;
  
  return { lat, lng };
}
