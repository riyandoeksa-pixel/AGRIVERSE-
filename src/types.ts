export type View = 'home' | 'monitoring' | 'ai' | 'marketplace' | 'stats' | 'community' | 'profile' | 'tasks' | 'rotation' | 'scanner';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  dueDate: string;
  category: 'irrigation' | 'pest' | 'harvest' | 'maintenance' | 'other';
  assignedSector?: string;
  createdAt: string;
  userId: string;
  reminderAt?: string;
}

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

export interface Product {
  id: string;
  name: string;
  price: number;
  rating: number;
  image: string;
  category: string;
}

export interface SensorThreshold {
  id: string;
  sensorType: 'moisture' | 'temperature' | 'humidity';
  thresholdValue: number;
  condition: 'above' | 'below';
  isEnabled: boolean;
  userId: string;
  createdAt: string;
}

export interface CropRotationPlan {
  id: string;
  userId: string;
  currentCrop: string;
  soilCondition: string;
  plan: {
    year: number;
    crop: string;
    benefits: string;
  }[];
  createdAt: string;
}

export interface UserProfileData {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  preferredSectorId?: string;
  farmName?: string;
  totalArea?: number;
  primaryCrop?: string;
}
