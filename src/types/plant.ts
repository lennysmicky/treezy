export interface TreeNote {
  id: string;
  text: string;
  createdAt: string; // ISO date string
}

export interface TreeImage {
  id: string;
  url: string; // URL to the image
  caption?: string;
  uploadedAt: string; // ISO date string
}

export enum HealthStatus {
  Healthy = "Healthy",
  RequiresAttention = "Requires Attention",
  Diseased = "Diseased",
  Unknown = "Unknown",
}

export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface Tree {
  id: string;
  name: string;
  species: string; // Could be an ID linking to a Species object
  age?: number; // in years
  location: Location;
  description?: string;
  healthStatus?: HealthStatus;
  images?: TreeImage[];
  notes?: TreeNote[];
  userId: string; // To associate with a user
  plantedAt?: string; // ISO date string
  lastCheckedAt?: string; // ISO date string
}

export interface Species {
  id: string;
  commonName: string;
  scientificName: string;
  description?: string;
  imageUrl?: string;
  careTips?: {
    watering?: string;
    sunlight?: string;
    soil?: string;
    pruning?: string;
  };
}

export interface DiagnosisResult {
  potentialProblems: string;
  careTips: string;
}
