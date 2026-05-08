export type Airport = {
  readonly id: number;
  readonly name: string;
  iata_code: string;
  icao_code: string;
  location: {
    city: string;
    country: string;
    latitude: number;
    longitude: number;
  };
  timezone: string;
  terminals: number;
};

export type Destination = {
  activities: [string, string, string];
  best_time_to_visit: string;
  continent: string;
  country: string;
  currency: string;
  description: string;
  readonly id: number;
  image: string;
  language: string;
  local_dishes: [string, string, string];
  name: string;
  population: string;
  top_attractions: [string, string, string, string];
};

export type Weather = {
  readonly id: number;
  readonly name: string;
  temperature: number;
  weather_description: string;
  humidity: number;
  wind_speed: number;
  pressure: number;
  visibility: number;
};

export type DashboardData = {
  city: string | null;
  country: string | null;
  temperature: number | null;
  weather: string | null;
  airport: string | null;
};
