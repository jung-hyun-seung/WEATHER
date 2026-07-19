import { ForecastDay } from '../types';
import { Calendar } from 'lucide-react';
import { motion } from 'motion/react';

interface DailyForecastProps {
  days: ForecastDay[];
}

export default function DailyForecast({ days }: DailyForecastProps) {
  const getDayLabel = (dateStr: string, index: number) => {
    if (index === 0) return '오늘 (Today)';
    if (index === 1) return '내일 (Tomorrow)';
    
    // Get Korean day name for index >= 2
    try {
      const date = new Date(dateStr);
      const daysOfWeek = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
      return daysOfWeek[date.getDay()];
    } catch {
      return dateStr;
    }
  };

  const formatDateKorean = (dateStr: string) => {
    try {
      const [year, month, day] = dateStr.split('-');
      return `${parseInt(month, 10)}월 ${parseInt(day, 10)}일`;
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-lg text-white" id="daily-forecast-card">
      <div className="flex items-center gap-2 mb-4 border-b border-white/10 pb-3">
        <Calendar className="w-5 h-5 text-indigo-300" />
        <h3 className="text-base font-semibold">3일간의 요약 예보</h3>
      </div>

      <div className="space-y-3" id="daily-forecast-list">
        {days.map((dayData, idx) => {
          const dayName = getDayLabel(dayData.date, idx);
          const dateStrKorean = formatDateKorean(dayData.date);
          const isToday = idx === 0;

          return (
            <motion.div
              key={dayData.date}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1, duration: 0.3 }}
              className={`flex items-center justify-between p-3.5 rounded-xl transition-colors ${
                isToday ? 'bg-white/10 border border-white/10' : 'bg-transparent border border-transparent hover:bg-white/5'
              }`}
            >
              {/* Day & Date */}
              <div className="flex flex-col min-w-[100px]">
                <span className={`text-sm font-semibold ${isToday ? 'text-blue-200' : 'text-white'}`}>
                  {dayName}
                </span>
                <span className="text-[11px] text-white/50">
                  {dateStrKorean}
                </span>
              </div>

              {/* Weather Condition */}
              <div className="flex items-center gap-2 shrink-0 md:min-w-[140px]">
                <img 
                  src={dayData.day.condition.icon.startsWith('//') ? `https:${dayData.day.condition.icon}` : dayData.day.condition.icon} 
                  alt={dayData.day.condition.text}
                  className="w-9 h-9 drop-shadow-md"
                  referrerPolicy="no-referrer"
                />
                <span className="text-xs text-white/80 hidden sm:inline font-sans">
                  {dayData.day.condition.text}
                </span>
              </div>

              {/* Rain chance indicator */}
              <div className="text-xs text-blue-300 font-semibold min-w-[50px] text-center">
                {dayData.day.daily_chance_of_rain > 0 ? (
                  <span className="flex items-center justify-center gap-0.5">
                    ☔ {dayData.day.daily_chance_of_rain}%
                  </span>
                ) : (
                  <span className="text-white/30 font-normal">-</span>
                )}
              </div>

              {/* Temp Range Slider */}
              <div className="flex items-center justify-end gap-3 font-mono text-xs">
                <span className="text-white/50 w-7 text-right">
                  {Math.round(dayData.day.mintemp_c)}°
                </span>
                
                {/* Visual horizontal bar */}
                <div className="w-16 h-1.5 bg-white/10 rounded-full relative overflow-hidden hidden xs:block">
                  <div 
                    className="absolute h-full bg-gradient-to-r from-blue-400 to-orange-400 rounded-full"
                    style={{
                      left: '15%',
                      right: '15%'
                    }}
                  />
                </div>

                <span className="font-bold text-orange-200 w-7 text-right">
                  {Math.round(dayData.day.maxtemp_c)}°
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
