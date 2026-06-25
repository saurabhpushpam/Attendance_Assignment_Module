import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useTheme } from '../../context/ThemeContext';

export const AttendanceChart = ({ data }) => {
  const { isDark } = useTheme();

  // Map backend status to user-friendly colors and labels
  const getStatusColor = (status) => {
    switch (status) {
      case 'present': return '#10b981'; // emerald-500
      case 'absent': return '#ef4444'; // red-500
      case 'late': return '#f59e0b'; // amber-500
      case 'half_day': return '#3b82f6'; // blue-500
      default: return '#9ca3af'; // gray-400
    }
  };

  // Format data for Recharts
  const chartData = data.map(item => {
    const date = new Date(item.date);
    return {
      name: date.toLocaleDateString('en-US', { weekday: 'short' }),
      date: item.date,
      hours: parseFloat(item.working_hours) || 0,
      status: item.status,
      fill: getStatusColor(item.status)
    };
  });

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0].payload;
      return (
        <div className="bg-white dark:bg-dark-card p-3 rounded shadow-lg border border-gray-100 dark:border-gray-700">
          <p className="font-semibold text-gray-900 dark:text-white mb-1">{dataPoint.date}</p>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            <span className="inline-block w-3 h-3 rounded-full mr-2" style={{ backgroundColor: dataPoint.fill }}></span>
            Status: <span className="capitalize">{dataPoint.status}</span>
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Hours: {dataPoint.hours}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={chartData}
          margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} vertical={false} />
          <XAxis 
            dataKey="name" 
            stroke={isDark ? '#9ca3af' : '#6b7280'}
            tick={{ fill: isDark ? '#9ca3af' : '#6b7280' }}
          />
          <YAxis 
            stroke={isDark ? '#9ca3af' : '#6b7280'}
            tick={{ fill: isDark ? '#9ca3af' : '#6b7280' }}
            label={{ 
              value: 'Working Hours', 
              angle: -90, 
              position: 'insideLeft',
              style: { fill: isDark ? '#9ca3af' : '#6b7280' }
            }} 
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar 
            dataKey="hours" 
            radius={[4, 4, 0, 0]}
            maxBarSize={50}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
