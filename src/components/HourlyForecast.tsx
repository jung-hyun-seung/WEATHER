import { ForecastHour } from '../types';
import { motion } from 'motion/react';
import { Clock, Navigation } from 'lucide-react';

interface HourlyForecastProps {
  hours: ForecastHour[];
  localTime: string;
}

export default function HourlyForecast({ hours, localTime }: HourlyForecastProps) {
  // Parse current hour from location localTime (format: "2026-07-18 18:24")
  const getCurrentHourIndex = () => {
    try {
      if (!localTime) return 0;
      const parts = localTime.split(' ');
      if (parts.length < 2) return 0;
      const timeParts = parts[1].split(':');
      return parseInt(timeParts[0], 10) || 0;
    } catch {
      return 0;
    }
  };

  const currentHour = getCurrentHourIndex();

  // Highlight or scroll starting from current hour
  // We can show all 24 hours but let the user easily see upcoming hours
  const formatHourString = (timeStr: string) => {
    try {
      const parts = timeStr.split(' ');
      if (parts.length < 2) return timeStr;
      const hourPart = parseInt(parts[1].split(':')[0], 10);
      
      if (hourPart === 0) return '오전 12시';
      if (hourPart === 12) return '오후 12시';
      return hourPart > 12 ? `오후 ${hourPart - 12}시` : `오전 ${hourPart}시`;
    } catch {
      return timeStr;
    }
  };

  return (
    <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-lg text-white" id="hourly-forecast-card">
      <div className="flex items-center gap-2 mb-4 border-b border-white/10 pb-3">
        <Clock className="w-5 h-5 text-blue-300" />
        <h3 className="text-base font-semibold">오늘의 시간대별 예보</h3>
      </div>
      
      {/* Scrollable grid strip */}
      <div 
        className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent select-none scroll-smooth"
        id="hourly-scroll-container"
      >
        {hours.map((hour, idx) => {
          const hourNum = parseInt(hour.time.split(' ')[1].split(':')[0], 10);
          const isCurrent = hourNum === currentHour;

          return (
            <motion.div
              key={hour.time}
              whileHover={{ scale: 1.05 }}
              className={`flex flex-col items-center justify-between min-w-[76px] py-4 px-2 rounded-xl transition-colors shrink-0 relative ${
                isCurrent 
                  ? 'bg-blue-600/45 border border-blue-400/50 shadow-inner' 
                  : 'bg-white/5 hover:bg-white/10 border border-white/5'
              }`}
            >
              {isCurrent && (
                <span className="absolute -top-2 px-1.5 py-0.5 bg-blue-500 text-[9px] font-bold uppercase tracking-wider rounded-full text-white scale-90">
                  현재
                </span>
              )}

              {/* Time */}
              <span className="text-[11px] text-white/70 font-medium">
                {formatHourString(hour.time)}
              </span>

              {/* Icon */}
              <img 
                src={hour.condition.icon.startsWith('//') ? `https:${hour.condition.icon}` : hour.condition.icon} 
                alt={hour.condition.text}
                className="w-10 h-10 my-1 drop-shadow-md object-contain"
                referrerPolicy="no-referrer"
              />

              {/* Temp */}
              <span className="text-base font-bold font-mono">
                {Math.round(hour.temp_c)}°
              </span>

              {/* Rain Probability */}
              <div className="mt-1 flex items-center justify-center text-[10px] text-blue-300 font-semibold h-4">
                {hour.chance_of_rain > 0 ? (
                  <span className="flex items-center gap-0.5">
                    ☔ {hour.chance_of_rain}%
                  </span>
                ) : (
                  <span className="text-white/30 text-[9px]">-</span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
