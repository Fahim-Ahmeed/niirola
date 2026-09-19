export type ParentLocationType = "UPAZILA" | "THANA";

export interface LocationItem {
  _id: string;
  name: string;
}

export interface DistrictLocationItem {
  _id: string;
  name: string;
  type: ParentLocationType;
}

export interface DistrictLocationsData {
  upazilas: DistrictLocationItem[];
  thanas: DistrictLocationItem[];
}

export interface GetDistrictsResponse {
  success: boolean;
  data: LocationItem[];
}

export interface GetDistrictLocationsResponse {
  success: boolean;
  data: DistrictLocationsData;
}

export interface GetAreasResponse {
  success: boolean;
  data: LocationItem[];
}
