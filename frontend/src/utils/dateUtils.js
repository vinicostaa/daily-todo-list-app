import { startOfWeek, format, addDays } from 'date-fns';

export const getWeekStartDate = (date = new Date()) => {
  // Get Monday as start of week
  const monday = startOfWeek(date, { weekStartsOn: 1 });
  return format(monday, 'yyyy-MM-dd');
};

export const getWeekDays = (weekStartDate) => {
  const start = new Date(weekStartDate + 'T00:00:00');
  const days = [];
  const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  
  for (let i = 0; i < 7; i++) {
    days.push({
      date: format(addDays(start, i), 'yyyy-MM-dd'),
      name: dayNames[i],
      dayOfWeek: i === 6 ? 0 : i + 1 // Convert to our format: 0=Sun,1=Mon,...,6=Sat
    });
  }
  return days;
};

export const formatDisplayDate = (dateStr) => {
  const date = new Date(dateStr + 'T00:00:00');
  return format(date, 'MMM d');
};
