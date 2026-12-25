export interface CityRegionQuery {
  keyword?: string;
  status?: string;
}

export interface CityRegionForm {
  regionId?: string;
  cityCode: string;
  cityName: string;
  adcode?: string;
  sortOrder: number;
  status: string;
  remark?: string;
}

export interface CityRegionVO extends CityRegionForm {
  regionId: string;
  isDefault: string;
  createTime?: string;
  updateTime?: string;
}
