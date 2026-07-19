import { useState, useEffect, useCallback, FormEvent } from 'react';
import { 
  Search, 
  MapPin, 
  RotateCw, 
  AlertCircle, 
  ExternalLink,
  Sun,
  Cloud,
  CloudRain,
  Moon,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { WeatherResponse, SearchSuggestion } from './types';
import WeatherDetails from './components/WeatherDetails';
import HourlyForecast from './components/HourlyForecast';
import DailyForecast from './components/DailyForecast';

const POPULAR_CITIES = [
  { name: '서울', query: 'Seoul' },
  { name: '부산', query: 'Busan' },
  { name: '제주', query: 'Jeju' },
  { name: '인천', query: 'Incheon' },
  { name: '대구', query: 'Daegu' },
  { name: '도쿄', query: 'Tokyo' },
  { name: '런던', query: 'London' },
  { name: '뉴욕', query: 'New York' },
];

export default function App() {
  const [cityQuery, setCityQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('Seoul');
  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showSuggestDropdown, setShowSuggestDropdown] = useState(false);

  // Fetch weather data from our server-side API proxy
  const fetchWeather = useCallback(async (query: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/weather?q=${encodeURIComponent(query)}`);
      if (!res.ok) {
        throw new Error('날씨 서버로부터 데이터를 받아올 수 없습니다.');
      }
      const data: WeatherResponse = await res.json();
      setWeather(data);
      setSelectedCity(data.location.name);
    } catch (err: any) {
      console.error(err);
      setError(err.message || '날씨 정보를 검색하는 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch autocomplete suggestions as the user types
  useEffect(() => {
    if (cityQuery.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(cityQuery)}`);
        if (res.ok) {
          const data: SearchSuggestion[] = await res.json();
          setSuggestions(data);
        }
      } catch (err) {
        console.error('검색 제안 오류:', err);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [cityQuery]);

  // Initial fetch on mount
  useEffect(() => {
    fetchWeather('Seoul');
  }, [fetchWeather]);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (cityQuery.trim()) {
      fetchWeather(cityQuery.trim());
      setCityQuery('');
      setShowSuggestDropdown(false);
    }
  };

  const handleSuggestionClick = (cityName: string) => {
    fetchWeather(cityName);
    setCityQuery('');
    setSuggestions([]);
    setShowSuggestDropdown(false);
  };

  // Determine dynamic background styling based on weather description and time of day
  const getDynamicStyles = () => {
    if (!weather) {
      return {
        background: 'from-[#0f172a] via-[#1e293b] to-[#0f172a]', // Default dark slate
        cardBg: 'bg-white/10 border-white/10',
        accentColor: 'text-blue-400'
      };
    }

    const condition = weather.current.condition.text.toLowerCase();
    const isDay = weather.current.is_day;

    if (!isDay) {
      // Night styling
      return {
        background: 'from-[#0a0f1d] via-[#111827] to-[#080c14]',
        cardBg: 'bg-white/5 border-white/5',
        accentColor: 'text-indigo-300'
      };
    }

    if (condition.includes('맑음') || condition.includes('sunny') || condition.includes('clear')) {
      // Warm golden sunny day styling
      return {
        background: 'from-[#0284c7] via-[#0369a1] to-[#0c4a6e]',
        cardBg: 'bg-white/15 border-white/10',
        accentColor: 'text-yellow-300'
      };
    }

    if (condition.includes('비') || condition.includes('rain') || condition.includes('shower')) {
      // Stormy rainy day styling
      return {
        background: 'from-[#334155] via-[#475569] to-[#1e293b]',
        cardBg: 'bg-black/10 border-white/5',
        accentColor: 'text-blue-300'
      };
    }

    if (condition.includes('흐림') || condition.includes('구름') || condition.includes('cloudy') || condition.includes('mist') || condition.includes('overcast')) {
      // Overcast cloudy day styling
      return {
        background: 'from-[#475569] via-[#64748b] to-[#334155]',
        cardBg: 'bg-white/10 border-white/10',
        accentColor: 'text-sky-300'
      };
    }

    // Default daylight
    return {
      background: 'from-[#0ea5e9] via-[#0284c7] to-[#1e3a8a]',
      cardBg: 'bg-white/10 border-white/10',
      accentColor: 'text-blue-300'
    };
  };

  const styles = getDynamicStyles();

  return (
    <div className={`min-h-screen bg-gradient-to-br ${styles.background} transition-all duration-1000 ease-out font-sans flex flex-col`} id="main-app-container">
      
      {/* Header Banner for Environment setup help (API Key warning) */}
      {weather && weather.isMock && (
        <div className="bg-amber-500/20 border-b border-amber-500/30 text-amber-200 px-4 py-2.5 text-xs text-center flex items-center justify-center gap-2" id="demo-banner">
          <Info className="w-4 h-4 shrink-0" />
          <span>현재 <strong>데모 데이터</strong>를 사용하고 있습니다. 실시간 날씨를 사용하려면 AI Studio 좌측 하단의 Secrets 패널에서 <code>WEATHER_API_KEY</code>를 등록하세요.</span>
          <a href="https://www.weatherapi.com/" target="_blank" rel="noopener noreferrer" className="underline inline-flex items-center gap-0.5 ml-1 font-bold hover:text-white">
            무료 API 키 발급 <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}

      {/* Main Container */}
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 flex-1 flex flex-col justify-between" id="content-inner">
        
        {/* Navigation & Search Area */}
        <header className="mb-6" id="app-header">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            
            {/* Title */}
            <div className="flex items-center gap-2.5 text-white" id="brand-area">
              <div className="p-2 bg-white/10 rounded-xl border border-white/15 shadow-md">
                {weather?.current.is_day ? (
                  <Sun className="w-6 h-6 text-yellow-300 animate-pulse" />
                ) : (
                  <Moon className="w-6 h-6 text-indigo-200" />
                )}
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">오늘의 날씨</h1>
                <p className="text-[10px] text-white/60 tracking-wider uppercase font-semibold font-mono">Weather Today</p>
              </div>
            </div>

            {/* Weather search bar */}
            <div className="w-full md:max-w-md relative" id="search-section">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                <input
                  type="text"
                  placeholder="도시 이름을 입력하세요 (예: Seoul, Jeju, 런던)..."
                  value={cityQuery}
                  onChange={(e) => {
                    setCityQuery(e.target.value);
                    setShowSuggestDropdown(true);
                  }}
                  onFocus={() => setShowSuggestDropdown(true)}
                  className="w-full bg-white/10 hover:bg-white/15 focus:bg-white/20 text-white placeholder-white/50 border border-white/10 rounded-2xl py-2.5 pl-4 pr-11 text-sm outline-none transition-all shadow-md focus:ring-2 focus:ring-white/20"
                  id="city-search-input"
                />
                <button
                  type="submit"
                  className="absolute right-3.5 text-white/60 hover:text-white transition-colors"
                  aria-label="도시 검색"
                >
                  <Search className="w-5 h-5" />
                </button>
              </form>

              {/* Autocomplete Suggestions drop-down */}
              <AnimatePresence>
                {showSuggestDropdown && suggestions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="absolute z-50 left-0 right-0 mt-2 bg-slate-900/95 backdrop-blur-md border border-white/10 rounded-2xl overflow-hidden shadow-2xl max-h-60 overflow-y-auto"
                    id="autocomplete-dropdown"
                  >
                    {suggestions.map((item, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSuggestionClick(item.name)}
                        className="w-full text-left px-4 py-3 hover:bg-white/10 text-white text-sm transition-colors border-b border-white/5 last:border-0 flex items-center justify-between"
                      >
                        <span className="font-semibold">{item.name}</span>
                        <span className="text-xs text-white/40">{item.region}, {item.country}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Quick Popular Suggestions chips */}
          <div className="flex flex-wrap gap-2 mt-4 justify-center md:justify-start" id="popular-suggestions">
            {POPULAR_CITIES.map((city) => (
              <button
                key={city.query}
                onClick={() => fetchWeather(city.query)}
                className={`px-3 py-1.5 text-xs rounded-full border transition-all duration-300 font-medium cursor-pointer ${
                  selectedCity.toLowerCase() === city.query.toLowerCase()
                    ? 'bg-white text-slate-900 border-white font-bold shadow-md'
                    : 'bg-white/5 hover:bg-white/10 text-white border-white/10'
                }`}
              >
                {city.name}
              </button>
            ))}
          </div>
        </header>

        {/* Loading and Error states */}
        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 text-white" id="loading-spinner-box">
            <RotateCw className="w-10 h-10 animate-spin text-blue-300 mb-4" />
            <p className="text-sm font-medium text-white/80">최신 기상 날씨를 불러오는 중입니다...</p>
          </div>
        ) : error ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 text-white" id="error-box">
            <AlertCircle className="w-12 h-12 text-red-400 mb-4 animate-bounce" />
            <h3 className="text-lg font-bold">오류가 발생했습니다</h3>
            <p className="text-sm text-white/70 mt-1 max-w-md text-center">{error}</p>
            <button
              onClick={() => fetchWeather('Seoul')}
              className="mt-6 px-5 py-2 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl text-sm font-medium transition-all"
            >
              서울(기본값)로 다시 시도
            </button>
          </div>
        ) : weather ? (
          /* Main Weather Panel */
          <main className="flex-1 space-y-6" id="weather-dashboard">
            
            {/* 1. Hero Weather Card (Large summary display) */}
            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="relative overflow-hidden rounded-3xl p-6 sm:p-8 text-white flex flex-col justify-between shadow-xl bg-white/10 border border-white/15 backdrop-blur-lg"
              id="hero-weather-card"
            >
              {/* Top Row: Location & Timestamp */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-5 h-5 text-blue-300 shrink-0 mt-0.5" />
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight">
                      {weather.location.name}
                    </h2>
                    <p className="text-xs text-white/60 mt-0.5 font-medium">
                      {weather.location.region}, {weather.location.country}
                    </p>
                  </div>
                </div>
                <div className="text-left sm:text-right font-mono">
                  <p className="text-xs text-white/50">현지 관측 시간</p>
                  <p className="text-sm font-medium text-white/90 mt-0.5">
                    {weather.location.localtime}
                  </p>
                </div>
              </div>

              {/* Middle Row: Temperature and Main illustration */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center py-6">
                
                {/* Temp and Condition details */}
                <div className="flex items-center gap-6" id="hero-temp-block">
                  <div className="relative font-mono font-bold text-7xl sm:text-8xl tracking-tighter text-white">
                    {Math.round(weather.current.temp_c)}
                    <span className="absolute text-4xl sm:text-5xl top-0 -right-7 sm:-right-8 font-light font-sans text-blue-200">°</span>
                  </div>
                  
                  <div className="flex flex-col">
                    <div className="flex items-center gap-1.5">
                      <img 
                        src={weather.current.condition.icon.startsWith('//') ? `https:${weather.current.condition.icon}` : weather.current.condition.icon} 
                        alt={weather.current.condition.text}
                        className="w-10 h-10 object-contain drop-shadow-md"
                        referrerPolicy="no-referrer"
                      />
                      <span className="text-lg font-bold tracking-tight">
                        {weather.current.condition.text}
                      </span>
                    </div>
                    
                    {/* High & Low Temp */}
                    <p className="text-xs text-white/70 mt-1 font-medium">
                      최저 <span className="font-mono text-blue-200">{Math.round(weather.forecast.forecastday[0].day.mintemp_c)}°</span>
                      <span className="mx-1.5 text-white/30">|</span>
                      최고 <span className="font-mono text-orange-300">{Math.round(weather.forecast.forecastday[0].day.maxtemp_c)}°</span>
                    </p>

                    {/* Feels like */}
                    <p className="text-xs text-white/70 mt-0.5">
                      체감 온도 <span className="font-mono font-bold text-white">{Math.round(weather.current.feelslike_c)}°</span>
                    </p>
                  </div>
                </div>

                {/* Subtext info panel inside Hero card */}
                <div className="bg-white/5 rounded-2xl p-4 border border-white/5 text-xs text-white/80 space-y-2">
                  <p className="font-bold border-b border-white/5 pb-1 text-[11px] uppercase tracking-wider text-white/40">기상 개요</p>
                  <p>
                    오늘 {weather.location.name} 지역의 최고 기온은 {Math.round(weather.forecast.forecastday[0].day.maxtemp_c)}°C 이며,
                    평균 습도는 {weather.current.humidity}% 입니다. 
                  </p>
                  <p>
                    {weather.forecast.forecastday[0].day.daily_chance_of_rain > 30 ? (
                      <span className="text-blue-300 font-semibold">🌧️ 강수 확률이 {weather.forecast.forecastday[0].day.daily_chance_of_rain}%로 우산을 챙기시는 것을 권장합니다.</span>
                    ) : (
                      <span className="text-teal-300 font-semibold">☀️ 야외 활동을 하기에 무리가 없는 양호한 기상 조건입니다.</span>
                    )}
                  </p>
                </div>

              </div>
            </motion.section>

            {/* Grid Layout containing Details, Hourly timeline & Daily forecasts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="dashboard-lower-grid">
              
              {/* Detailed Bento & Hourly Lineup (2-column layout on Desktop) */}
              <div className="lg:col-span-2 space-y-6" id="left-dashboard-cards">
                <WeatherDetails 
                  current={weather.current} 
                  astro={weather.forecast.forecastday[0].astro} 
                />
                
                <HourlyForecast 
                  hours={weather.forecast.forecastday[0].hour} 
                  localTime={weather.location.localtime} 
                />
              </div>

              {/* 3-day Summary Forecast (1-column layout on Desktop) */}
              <div className="lg:col-span-1" id="right-dashboard-cards">
                <DailyForecast 
                  days={weather.forecast.forecastday} 
                />
              </div>

            </div>

            {/* Warnings or API errors if present */}
            {weather.apiError && (
              <div className="bg-red-500/20 border border-red-500/30 rounded-2xl p-4 text-xs text-red-200 flex items-center gap-2.5 mt-4" id="api-warning-bar">
                <AlertCircle className="w-5 h-5 shrink-0 text-red-400" />
                <span>{weather.apiError}</span>
              </div>
            )}

          </main>
        ) : null}

        {/* Footer */}
        <footer className="mt-12 border-t border-white/10 pt-6 pb-2 text-center text-xs text-white/40 font-medium" id="app-footer">
          <p>© 2026 오늘의 날씨 (Weather Today) • Powered by WeatherAPI</p>
        </footer>

      </div>
    </div>
  );
}
