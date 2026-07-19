import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // High-fidelity mock database for Korean and global cities as a robust fallback
  const getMockWeatherData = (city: string) => {
    const normCity = city.toLowerCase().trim();
    let cityName = "Seoul";
    let regionName = "Seoul";
    let countryName = "South Korea";

    if (normCity.includes("seoul") || normCity.includes("서울")) {
      cityName = "Seoul";
      regionName = "Seoul";
      countryName = "South Korea";
    } else if (normCity.includes("busan") || normCity.includes("부산")) {
      cityName = "Busan";
      regionName = "Busan";
      countryName = "South Korea";
    } else if (normCity.includes("jeju") || normCity.includes("제주")) {
      cityName = "Jeju";
      regionName = "Jeju-do";
      countryName = "South Korea";
    } else if (normCity.includes("incheon") || normCity.includes("인천")) {
      cityName = "Incheon";
      regionName = "Incheon";
      countryName = "South Korea";
    } else if (normCity.includes("daegu") || normCity.includes("대구")) {
      cityName = "Daegu";
      regionName = "Daegu";
      countryName = "South Korea";
    } else if (normCity.includes("tokyo") || normCity.includes("도쿄")) {
      cityName = "Tokyo";
      regionName = "Tokyo";
      countryName = "Japan";
    } else if (normCity.includes("london") || normCity.includes("런던")) {
      cityName = "London";
      regionName = "Greater London";
      countryName = "United Kingdom";
    } else if (normCity.includes("new york") || normCity.includes("뉴욕")) {
      cityName = "New York";
      regionName = "New York";
      countryName = "United States";
    } else {
      cityName = city.charAt(0).toUpperCase() + city.slice(1);
      regionName = cityName;
      countryName = "Worldwide";
    }

    // Dynamic attributes based on city
    let temp = 26;
    let conditionText = "맑음";
    let conditionIcon = "//cdn.weatherapi.com/weather/64x64/day/113.png";
    let humidity = 65;
    let windKph = 10.5;
    let uv = 6.0;
    let code = 1000;
    
    // Air Quality values
    let pm2_5 = 14.5;
    let pm10 = 22.1;
    let usEpaIndex = 1; // 1: Good, 2: Moderate, 3: Unhealthy for sensitive groups, 4: Unhealthy, etc.

    if (cityName === "Seoul") {
      temp = 25;
      conditionText = "흐림";
      conditionIcon = "//cdn.weatherapi.com/weather/64x64/day/122.png";
      humidity = 72;
      windKph = 8.0;
      uv = 4.0;
      code = 1009;
      pm2_5 = 45.2;
      pm10 = 82.5;
      usEpaIndex = 3; // 나쁨
    } else if (cityName === "Jeju") {
      temp = 28;
      conditionText = "구름 많음";
      conditionIcon = "//cdn.weatherapi.com/weather/64x64/day/116.png";
      humidity = 80;
      windKph = 14.5;
      uv = 8.0;
      code = 1003;
      pm2_5 = 8.4;
      pm10 = 15.1;
      usEpaIndex = 1; // 좋음
    } else if (cityName === "London") {
      temp = 17;
      conditionText = "가벼운 비";
      conditionIcon = "//cdn.weatherapi.com/weather/64x64/day/296.png";
      humidity = 85;
      windKph = 18.0;
      uv = 2.0;
      code = 1183;
      pm2_5 = 11.2;
      pm10 = 18.4;
      usEpaIndex = 1; // 좋음
    } else if (normCity.includes("대구") || cityName === "Daegu") {
      temp = 32;
      conditionText = "아주 맑고 더움";
      conditionIcon = "//cdn.weatherapi.com/weather/64x64/day/113.png";
      humidity = 48;
      windKph = 6.0;
      uv = 9.0;
      code = 1000;
      pm2_5 = 28.5;
      pm10 = 48.0;
      usEpaIndex = 2; // 보통
    } else if (cityName === "Busan") {
      pm2_5 = 18.5;
      pm10 = 34.0;
      usEpaIndex = 2; // 보통
    }

    const todayStr = new Date().toISOString().split('T')[0];

    return {
      location: {
        name: cityName,
        region: regionName,
        country: countryName,
        localtime: new Date().toISOString().replace('T', ' ').substring(0, 16),
        tz_id: "Asia/Seoul"
      },
      current: {
        temp_c: temp,
        condition: {
          text: conditionText,
          icon: conditionIcon,
          code: code
        },
        wind_kph: windKph,
        humidity: humidity,
        feelslike_c: temp + 1,
        uv: uv,
        pressure_mb: 1012,
        vis_km: 10.0,
        precip_mm: conditionText.includes("비") ? 3.2 : 0.0,
        is_day: 1,
        air_quality: {
          co: 250.5,
          no2: 12.5,
          o3: 45.2,
          so2: 2.1,
          pm2_5: pm2_5,
          pm10: pm10,
          "us-epa-index": usEpaIndex,
          "gb-defra-index": usEpaIndex
        }
      },
      forecast: {
        forecastday: [
          {
            date: todayStr,
            day: {
              maxtemp_c: temp + 4,
              mintemp_c: temp - 3,
              avgtemp_c: temp,
              maxwind_kph: windKph + 5,
              avghumidity: humidity,
              daily_chance_of_rain: conditionText.includes("비") ? 85 : (conditionText.includes("구름") ? 30 : 10),
              condition: {
                text: conditionText,
                icon: conditionIcon
              },
              uv: uv
            },
            astro: {
              sunrise: "05:24 AM",
              sunset: "07:53 PM",
              moonrise: "09:15 AM",
              moonset: "10:30 PM",
              moon_phase: "Waxing Crescent",
              moon_illumination: 15
            },
            hour: Array.from({ length: 24 }, (_, i) => {
              const hourTemp = temp + Math.sin((i - 6) * Math.PI / 12) * 5;
              const isNight = i > 19 || i < 6;
              let hIcon = conditionIcon;
              let hText = conditionText;
              
              if (isNight) {
                hIcon = "//cdn.weatherapi.com/weather/64x64/night/113.png";
                hText = "맑음";
              }

              return {
                time: `${todayStr} ${String(i).padStart(2, '0')}:00`,
                temp_c: Math.round(hourTemp * 10) / 10,
                condition: {
                  text: hText,
                  icon: hIcon
                },
                wind_kph: windKph,
                humidity: humidity + (isNight ? 10 : -5),
                chance_of_rain: conditionText.includes("비") ? 80 : 10
              };
            })
          },
          {
            date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
            day: {
              maxtemp_c: temp + 3,
              mintemp_c: temp - 2,
              avgtemp_c: temp + 1,
              maxwind_kph: windKph - 2,
              avghumidity: humidity - 5,
              daily_chance_of_rain: 15,
              condition: {
                text: "맑음",
                icon: "//cdn.weatherapi.com/weather/64x64/day/113.png"
              },
              uv: uv + 1
            },
            astro: {
              sunrise: "05:25 AM",
              sunset: "07:52 PM"
            }
          },
          {
            date: new Date(Date.now() + 172800000).toISOString().split('T')[0],
            day: {
              maxtemp_c: temp + 1,
              mintemp_c: temp - 4,
              avgtemp_c: temp - 1,
              maxwind_kph: windKph + 3,
              avghumidity: humidity + 8,
              daily_chance_of_rain: 70,
              condition: {
                text: "흐리고 비",
                icon: "//cdn.weatherapi.com/weather/64x64/day/302.png"
              },
              uv: uv - 2
            },
            astro: {
              sunrise: "05:26 AM",
              sunset: "07:51 PM"
            }
          }
        ]
      },
      isMock: true
    };
  };

  // Weather Forecast API
  app.get('/api/weather', async (req, res) => {
    try {
      const city = (req.query.q as string) || 'Seoul';
      const apiKey = process.env.WEATHER_API_KEY;

      if (!apiKey || apiKey === 'YOUR_WEATHER_API_KEY' || apiKey === '') {
        console.warn("WEATHER_API_KEY is not defined in environment variables. Providing high-fidelity mock data.");
        const mockData = getMockWeatherData(city);
        return res.json(mockData);
      }

      // Fetch live forecast from WeatherAPI.com
      const url = `http://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${encodeURIComponent(city)}&days=3&aqi=yes&alerts=no&lang=ko`;
      const response = await fetch(url);
      
      if (!response.ok) {
        const errText = await response.text();
        console.error("WeatherAPI error response:", errText);
        const mockData = getMockWeatherData(city);
        return res.json({
          ...mockData,
          apiError: "WeatherAPI Key가 유효하지 않거나 한도 초과입니다. 데모 데이터를 표시합니다."
        });
      }

      const data = await response.json();
      return res.json({
        ...data,
        isMock: false
      });
    } catch (error: any) {
      console.error("Weather fetching server-side error:", error);
      const mockData = getMockWeatherData((req.query.q as string) || 'Seoul');
      return res.json({
        ...mockData,
        apiError: `날씨 정보를 불러오는 중 서버 오류가 발생했습니다 (${error.message}). 데모 데이터를 표시합니다.`
      });
    }
  });

  // Search Autocomplete API
  app.get('/api/search', async (req, res) => {
    try {
      const q = (req.query.q as string) || '';
      const apiKey = process.env.WEATHER_API_KEY;

      if (!q || q.length < 2) {
        return res.json([]);
      }

      if (!apiKey || apiKey === 'YOUR_WEATHER_API_KEY' || apiKey === '') {
        // High fidelity mock autocomplete
        const mocks = [
          { name: "Seoul", region: "Seoul", country: "South Korea" },
          { name: "Busan", region: "Busan", country: "South Korea" },
          { name: "Jeju", region: "Jeju-do", country: "South Korea" },
          { name: "Incheon", region: "Incheon", country: "South Korea" },
          { name: "Daegu", region: "Daegu", country: "South Korea" },
          { name: "Tokyo", region: "Tokyo", country: "Japan" },
          { name: "London", region: "Greater London", country: "United Kingdom" },
          { name: "New York", region: "New York", country: "United States" }
        ];
        
        const filtered = mocks.filter(m => 
          m.name.toLowerCase().includes(q.toLowerCase()) || 
          m.region.toLowerCase().includes(q.toLowerCase()) ||
          m.country.toLowerCase().includes(q.toLowerCase())
        );
        return res.json(filtered);
      }

      const url = `http://api.weatherapi.com/v1/search.json?key=${apiKey}&q=${encodeURIComponent(q)}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        return res.json([]);
      }
      
      const data = await response.json();
      return res.json(data);
    } catch (error) {
      console.error("Search server-side error:", error);
      return res.json([]);
    }
  });

  // Serve Vite app client-side
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Weather Server running on port ${PORT}`);
  });
}

startServer();
