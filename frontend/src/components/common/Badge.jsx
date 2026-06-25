export const Badge = ({ children, variant = 'gray' }) => {
  const variants = {
    gray: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
    green: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
    red: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    blue: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    yellow: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
    purple: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${variants[variant] || variants.gray}`}>
      {children}
    </span>
  );
};

export const StatusBadge = ({ status }) => {
  const mapStatusToVariant = (s) => {
    switch (s?.toLowerCase()) {
      case 'active':
      case 'present':
      case 'approved':
        return 'green';
      case 'inactive':
      case 'absent':
      case 'rejected':
        return 'red';
      case 'late':
      case 'pending':
        return 'yellow';
      case 'half_day':
        return 'blue';
      default:
        return 'gray';
    }
  };

  return <Badge variant={mapStatusToVariant(status)}>{status?.replace('_', ' ')}</Badge>;
};
