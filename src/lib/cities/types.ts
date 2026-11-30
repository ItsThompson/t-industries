export type Continent = "Asia" | "Europe" | "North America";

export interface City {
  id: string;
  name: string;
  region: string;
  continent: Continent;
  latitude: number;
  longitude: number;
}

export interface ContinentGroup {
  continent: Continent;
  cities: City[];
}
