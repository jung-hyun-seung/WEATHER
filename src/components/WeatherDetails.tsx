import { WeatherCurrent, AstroData } from '../types';
import { 
  Droplets, 
  Wind, 
  Sun, 
  Sunrise, 
  Sunset, 
  Gauge, 
  Eye, 
  CloudRain 
} from 'lucide-react';
import { motion } from 'motion/react';

interface WeatherDetailsProps {
  current: WeatherCurrent;
  astro: AstroData;
}

export default function WeatherDetails({ current, astro }: WeatherDetailsProps) {
  // Helpers to classify indices
  const getUVStatus = (uv: number) => {
    if (uv <= 2) return { text: '낮음', color: 'text-green-300' };
    if (uv <= 5) return { text: '보통', color: 'text-yellow-300' };
    if (uv <= 7) return { text: '높음', color: 'text-orange-400' };
    return { text: '매우 높음', color: 'text-red-400' };
  };

  const getHumidityStatus = (hum: number) => {
    if (hum < 30) return '건조함';
    if (hum <= 60) return '쾌적함';
    if (hum <= 80) return '다소 습함';
    return '매우 습함';
  };

  const getAirQualityStatus = () => {
    const aq = current.air_quality;
    if (!aq) return null;

    const pm10 = aq.pm10;
    const pm25 = aq.pm2_5;

    let grade = "보통";
    let color = "text-sky-300";
    let bgAccent = "bg-sky-500/10 border-sky-500/20";
    let iconColor = "text-sky-400";
    let description = "실외 활동 시 특별히 행동에 제약을 받을 필요는 없습니다.";

    // Korea Air Quality Standards mapping:
    // PM10: 좋음(0-30), 보통(31-80), 나쁨(81-150), 매우나쁨(151+)
    // PM2.5: 좋음(0-15), 보통(16-35), 나쁨(36-75), 매우나쁨(76+)
    if (pm10 <= 30 && pm25 <= 15) {
      grade = "좋음";
      color = "text-emerald-300";
      bgAccent = "bg-emerald-500/10 border-emerald-500/20";
      iconColor = "text-emerald-400";
      description = "대기가 매우 청정하며 상쾌합니다. 마음껏 야외 활동을 즐기세요!";
    } else if (pm10 <= 80 && pm25 <= 35) {
      grade = "보통";
      color = "text-sky-300";
      bgAccent = "bg-sky-500/10 border-sky-500/20";
      iconColor = "text-sky-400";
      description = "대기질이 무난한 수준입니다. 환기나 산책을 즐기기에 좋은 날입니다.";
    } else if (pm10 <= 150 || pm25 <= 75) {
      grade = "나쁨";
      color = "text-amber-400";
      bgAccent = "bg-amber-500/10 border-amber-500/20";
      iconColor = "text-amber-500";
      description = "미세먼지 농도가 높습니다. 민감군(어린이, 노약자)은 무리한 실외 활동을 피해 주세요.";
    } else {
      grade = "매우 나쁨";
      color = "text-red-400";
      bgAccent = "bg-red-500/10 border-red-500/20";
      iconColor = "text-red-500";
      description = "초미세먼지 경보 수준! 긴급하지 않은 실외 활동은 자제하고 보건용 마스크를 꼭 착용하세요.";
    }

    return { grade, color, bgAccent, iconColor, description, pm10, pm25 };
  };

  const uvStatus = getUVStatus(current.uv);
  const humidityStatus = getHumidityStatus(current.humidity);
  const aqiInfo = getAirQualityStatus();

  const cardVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  return (
    <motion.div 
      className="grid grid-cols-2 md:grid-cols-3 gap-4"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      id="weather-details-grid"
    >
      {/* 0. 대기질 정보 (AQI) - Featured Wide Bento Card */}
      {aqiInfo && (
        <motion.div 
          variants={cardVariants}
          className={`col-span-2 md:col-span-3 ${aqiInfo.bgAccent} backdrop-blur-md border rounded-2xl p-5 flex flex-col justify-between shadow-lg relative overflow-hidden`}
          id="detail-aqi"
        >
          {/* Subtle light background glow */}
          <div className="absolute -right-10 -top-10 w-32 h-32 bg-white/5 rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-center justify-between text-white border-b border-white/10 pb-2.5">
            <div className="flex items-center gap-2">
              <Wind className={`w-5 h-5 ${aqiInfo.iconColor}`} />
              <span className="text-sm font-semibold">실시간 미세먼지 및 대기질 정보</span>
            </div>
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full bg-white/10 ${aqiInfo.color}`}>
              대기 등급: {aqiInfo.grade}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            {/* PM10 (미세먼지) */}
            <div className="bg-white/5 rounded-xl p-3 border border-white/5">
              <div className="flex justify-between text-xs text-white/60 mb-1">
                <span>미세먼지 (PM10)</span>
                <span className="font-mono text-white font-semibold">{Math.round(aqiInfo.pm10)} ㎍/㎥</span>
              </div>
              <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-1000 ${
                    aqiInfo.pm10 <= 30 ? 'bg-emerald-400' :
                    aqiInfo.pm10 <= 80 ? 'bg-sky-400' :
                    aqiInfo.pm10 <= 150 ? 'bg-amber-400' : 'bg-red-400'
                  }`}
                  style={{ width: `${Math.min((aqiInfo.pm10 / 150) * 100, 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-white/40 mt-1 font-mono">
                <span>좋음 (30)</span>
                <span>보통 (80)</span>
                <span>나쁨 (150)</span>
              </div>
            </div>

            {/* PM2.5 (초미세먼지) */}
            <div className="bg-white/5 rounded-xl p-3 border border-white/5">
              <div className="flex justify-between text-xs text-white/60 mb-1">
                <span>초미세먼지 (PM2.5)</span>
                <span className="font-mono text-white font-semibold">{Math.round(aqiInfo.pm25)} ㎍/㎥</span>
              </div>
              <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-1000 ${
                    aqiInfo.pm25 <= 15 ? 'bg-emerald-400' :
                    aqiInfo.pm25 <= 35 ? 'bg-sky-400' :
                    aqiInfo.pm25 <= 75 ? 'bg-amber-400' : 'bg-red-400'
                  }`}
                  style={{ width: `${Math.min((aqiInfo.pm25 / 75) * 100, 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-white/40 mt-1 font-mono">
                <span>좋음 (15)</span>
                <span>보통 (35)</span>
                <span>나쁨 (75)</span>
              </div>
            </div>
          </div>

          <p className="text-xs text-white/80 mt-3 flex items-center gap-1.5 bg-white/5 px-3 py-2 rounded-lg border border-white/5">
            <span className="text-base leading-none">💡</span> {aqiInfo.description}
          </p>
        </motion.div>
      )}
      {/* 1. 습도 (Humidity) */}
      <motion.div 
        variants={cardVariants}
        className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col justify-between shadow-md"
        id="detail-humidity"
      >
        <div className="flex items-center justify-between text-white/70">
          <span className="text-sm font-medium">습도</span>
          <Droplets className="w-5 h-5 text-blue-300" />
        </div>
        <div className="mt-4">
          <div className="text-3xl font-bold text-white font-mono">{current.humidity}%</div>
          <p className="text-xs text-white/80 mt-1 font-sans">{humidityStatus}</p>
        </div>
      </motion.div>

      {/* 2. 바람 (Wind) */}
      <motion.div 
        variants={cardVariants}
        className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col justify-between shadow-md"
        id="detail-wind"
      >
        <div className="flex items-center justify-between text-white/70">
          <span className="text-sm font-medium">풍속</span>
          <Wind className="w-5 h-5 text-teal-300" />
        </div>
        <div className="mt-4">
          <div className="text-3xl font-bold text-white font-mono">{current.wind_kph} <span className="text-lg">km/h</span></div>
          <p className="text-xs text-white/80 mt-1 font-sans">지속 부는 대기 흐름</p>
        </div>
      </motion.div>

      {/* 3. 자외선 지수 (UV) */}
      <motion.div 
        variants={cardVariants}
        className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col justify-between shadow-md"
        id="detail-uv"
      >
        <div className="flex items-center justify-between text-white/70">
          <span className="text-sm font-medium">자외선 지수</span>
          <Sun className="w-5 h-5 text-yellow-300" />
        </div>
        <div className="mt-4">
          <div className="text-3xl font-bold text-white font-mono">{current.uv}</div>
          <p className={`text-xs mt-1 font-bold ${uvStatus.color}`}>{uvStatus.text}</p>
        </div>
      </motion.div>

      {/* 4. 일출 & 일몰 (Astro) */}
      <motion.div 
        variants={cardVariants}
        className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col justify-between col-span-2 md:col-span-1 shadow-md"
        id="detail-astro"
      >
        <div className="flex items-center justify-between text-white/70">
          <span className="text-sm font-medium">태양 주기</span>
          <Sunrise className="w-5 h-5 text-amber-300" />
        </div>
        <div className="grid grid-cols-2 gap-2 mt-4">
          <div className="flex items-center gap-2">
            <Sunrise className="w-4 h-4 text-amber-200 shrink-0" />
            <div>
              <p className="text-[10px] text-white/50 leading-none">일출</p>
              <p className="text-sm font-semibold text-white font-mono mt-0.5">{astro.sunrise}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Sunset className="w-4 h-4 text-orange-300 shrink-0" />
            <div>
              <p className="text-[10px] text-white/50 leading-none">일몰</p>
              <p className="text-sm font-semibold text-white font-mono mt-0.5">{astro.sunset}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* 5. 강수량 (Precipitation) */}
      <motion.div 
        variants={cardVariants}
        className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col justify-between shadow-md"
        id="detail-precip"
      >
        <div className="flex items-center justify-between text-white/70">
          <span className="text-sm font-medium">강수량</span>
          <CloudRain className="w-5 h-5 text-blue-400" />
        </div>
        <div className="mt-4">
          <div className="text-3xl font-bold text-white font-mono">{current.precip_mm} <span className="text-lg">mm</span></div>
          <p className="text-xs text-white/80 mt-1 font-sans">오늘의 총 누적 강수</p>
        </div>
      </motion.div>

      {/* 6. 기압 및 가시거리 (Pressure & Visibility) */}
      <motion.div 
        variants={cardVariants}
        className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col justify-between shadow-md"
        id="detail-pressure"
      >
        <div className="flex items-center justify-between text-white/70">
          <span className="text-sm font-medium">대기 정보</span>
          <Gauge className="w-5 h-5 text-indigo-300" />
        </div>
        <div className="grid grid-cols-2 gap-1 mt-4">
          <div>
            <p className="text-[10px] text-white/50 leading-none">기압</p>
            <p className="text-sm font-bold text-white font-mono mt-0.5">{current.pressure_mb} <span className="text-[10px] font-normal">hPa</span></p>
          </div>
          <div>
            <p className="text-[10px] text-white/50 leading-none">가시거리</p>
            <p className="text-sm font-bold text-white font-mono mt-0.5">{current.vis_km} <span className="text-[10px] font-normal">km</span></p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
