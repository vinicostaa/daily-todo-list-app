import axios from 'axios';

const API_BASE_URL = '/api';

export const api = {
  // Activities
  getActivities: () => axios.get(`${API_BASE_URL}/activities`),
  createActivity: (activity) => axios.post(`${API_BASE_URL}/activities`, activity),
  updateActivity: (id, activity) => axios.put(`${API_BASE_URL}/activities/${id}`, activity),
  deleteActivity: (id) => axios.delete(`${API_BASE_URL}/activities/${id}`),
  deleteActivitiesByDay: (dayOfWeek) => axios.delete(`${API_BASE_URL}/activities/day/${dayOfWeek}`),
  
  // Completions
  getCompletions: (weekStartDate) => axios.get(`${API_BASE_URL}/completions/${weekStartDate}`),
  toggleCompletion: (activityId, weekStartDate) => 
    axios.post(`${API_BASE_URL}/completions/toggle`, { activityId, weekStartDate }),
  
  // All data
  getAllData: () => axios.get(`${API_BASE_URL}/all`)
};
