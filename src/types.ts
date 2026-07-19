export interface WeatherCondition {
  text: string;
  icon: string;
  code: number;
}

export interface WeatherLocation {
  name: string;
  region: string;
  country: string;
  localtime: string;
  tz_id: string;
}

export interface AirQuality {
  co: number;
  no2: number;
  o3: number;
  so2: number;
  pm2_5: number;
  pm10: number;
  "us-epa-index": number;
  "gb-defra-index": number;
}

export interface WeatherCurrent {
  temp_c: number;
  condition: WeatherCondition;
  wind_kph: number;
  humidity: number;
  feelslike_c: number;
  uv: number;
  pressure_mb: number;
  vis_km: number;
  precip_mm: number;
  is_day: number;
  air_quality?: AirQuality;
}

export interface ForecastHour {
  time: string;
  temp_c: number;
  condition: WeatherCondition;
  wind_kph: number;
  humidity: number;
  chance_of_rain: number;
}

export interface AstroData {
  sunrise: string;
  sunset: string;
  moonrise?: string;
  moonset?: string;
  moon_phase?: string;
  moon_illumination?: number;
}

export interface DayForecastData {
  maxtemp_c: number;
  mintemp_c: number;
  avgtemp_c: number;
  maxwind_kph: number;
  avghumidity: number;
  daily_chance_of_rain: number;
  condition: WeatherCondition;
  uv: number;
}

export interface ForecastDay {
  date: string;
  day: DayForecastData;
  astro: AstroData;
  hour: ForecastHour[];
}

export interface WeatherResponse {
  location: WeatherLocation;
  current: WeatherCurrent;
  forecast: {
    forecastday: ForecastDay[];
  };
  isMock: boolean;
  apiError?: string;
}

export interface SearchSuggestion {
  name: string;
  region: string;
  country: string;
}
