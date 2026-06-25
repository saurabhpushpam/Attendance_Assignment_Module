export const StatCard = ({ title, value, icon: Icon, colorClass, trend }) => {
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center">
        <div className={`p-3 rounded-lg ${colorClass}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div className="ml-5 w-0 flex-1">
          <dl>
            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
              {title}
            </dt>
            <dd>
              <div className="text-lg font-semibold text-gray-900 dark:text-white">
                {value}
              </div>
            </dd>
          </dl>
        </div>
      </div>
      {trend && (
        <div className="mt-4">
          <div className={`text-sm ${trend.isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
            <span className="font-medium">{trend.value}</span>
            <span className="text-gray-500 dark:text-gray-400 ml-2">{trend.label}</span>
          </div>
        </div>
      )}
    </div>
  );
};
