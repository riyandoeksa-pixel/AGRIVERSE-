export type View = 'home' | 'monitoring' | 'ai' | 'marketplace' | 'stats' | 'community';

export interface WeatherData {
  temp: number;
  wind: string;
  rain: string;
  moisture: number;
}

export interface SoilStatus {
  nitrogen: 'High' | 'Medium' | 'Low';
  phosphorus: 'High' | 'Medium' | 'Low';
  potassium: 'High' | 'Medium' | 'Low';
  ph: number;
}

export interface Task {
  id: string;
  title: string;
  status: 'In Progress' | 'Not Started';
  image?: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  rating: number;
  image: string;
  category: string;
}
