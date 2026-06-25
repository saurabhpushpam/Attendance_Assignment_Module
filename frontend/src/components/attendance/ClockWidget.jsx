import { useState, useEffect } from 'react';

export const ClockWidget = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="flex flex-col items-center justify-center py-6">
      <div className="text-4xl md:text-5xl font-mono font-bold text-gray-900 dark:text-white tracking-wider mb-2">
        {formatTime(time)}
      </div>
      <div className="text-sm md:text-base text-gray-500 dark:text-gray-400 font-medium">
        {formatDate(time)}
      </div>
    </div>
  );
};
