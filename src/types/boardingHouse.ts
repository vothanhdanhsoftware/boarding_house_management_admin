export interface BoardingHouse {
  id: number;
  name: string;
  address: string;
  province?: string | null;
  district?: string | null;
  ward?: string | null;
  description?: string | null;
  totalFloors?: number | null;
  avatarUrl?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string | null;
}

export interface UpdateBoardingHouseRequest {
  name?: string;
  address?: string;
  province?: string;
  district?: string;
  ward?: string;
  description?: string;
  totalFloors?: number;
  avatarUrl?: string;
}

export interface BoardingHouseFormValues {
  name: string;
  address: string;
  province?: string;
  district?: string;
  ward?: string;
  totalFloors?: number | null;
  description?: string;
  avatarUrl?: string;
}
