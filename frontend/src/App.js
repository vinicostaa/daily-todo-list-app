import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Button,
  AppBar,
  Toolbar,
  IconButton,
  Stack
} from '@mui/material';
import { Add as AddIcon, ChevronLeft, ChevronRight } from '@mui/icons-material';
import { format, addWeeks, subWeeks } from 'date-fns';
import WeekBoard from './components/WeekBoard';
import ActivityForm from './components/ActivityForm';
import { api } from './services/api';
import { getWeekStartDate } from './utils/dateUtils';

function App() {
  const [activities, setActivities] = useState([]);
  const [completions, setCompletions] = useState([]);
  const [currentWeekStart, setCurrentWeekStart] = useState(getWeekStartDate());
  const [formOpen, setFormOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [activitiesRes, completionsRes] = await Promise.all([
        api.getActivities(),
        api.getCompletions(currentWeekStart)
      ]);
      setActivities(activitiesRes.data);
      setCompletions(completionsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentWeekStart]);

  const handleToggleCompletion = async (activityId) => {
    try {
      await api.toggleCompletion(activityId, currentWeekStart);
      fetchData();
    } catch (error) {
      console.error('Error toggling completion:', error);
    }
  };

  const handleAddActivity = () => {
    setEditingActivity(null);
    setFormOpen(true);
  };

  const handleEditActivity = (activity) => {
    setEditingActivity(activity);
    setFormOpen(true);
  };

  const handleDeleteActivity = async (activityId) => {
    if (window.confirm('Are you sure you want to delete this activity?')) {
      try {
        await api.deleteActivity(activityId);
        fetchData();
      } catch (error) {
        console.error('Error deleting activity:', error);
      }
    }
  };

  const handleDeleteAllForDay = async (dayOfWeek) => {
    try {
      await api.deleteActivitiesByDay(dayOfWeek);
      fetchData();
    } catch (error) {
      console.error('Error deleting activities for day:', error);
    }
  };

  const handleSaveActivity = async (formData) => {
    try {
      if (editingActivity) {
        await api.updateActivity(editingActivity.id, formData);
      } else {
        await api.createActivity(formData);
      }
      fetchData();
    } catch (error) {
      console.error('Error saving activity:', error);
    }
  };

  const goToPreviousWeek = () => {
    const currentDate = new Date(currentWeekStart + 'T00:00:00');
    setCurrentWeekStart(getWeekStartDate(subWeeks(currentDate, 1)));
  };

  const goToNextWeek = () => {
    const currentDate = new Date(currentWeekStart + 'T00:00:00');
    setCurrentWeekStart(getWeekStartDate(addWeeks(currentDate, 1)));
  };

  const goToCurrentWeek = () => {
    setCurrentWeekStart(getWeekStartDate(new Date()));
  };

  const formatWeekRange = () => {
    const start = new Date(currentWeekStart + 'T00:00:00');
    const end = addWeeks(start, 1);
    end.setDate(end.getDate() - 1);
    return `${format(start, 'MMM d')} - ${format(end, 'MMM d, yyyy')}`;
  };

  return (
    <>
      <AppBar position="static" sx={{ mb: 4 }}>
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Daily Todo List
          </Typography>
          <Button color="inherit" onClick={handleAddActivity} startIcon={<AddIcon />}>
            Add Activity
          </Button>
        </Toolbar>
      </AppBar>
      
      <Container maxWidth="xl">
        <Box sx={{ mb: 3 }}>
          <Stack direction="row" alignItems="center" justifyContent="center" spacing={2}>
            <IconButton onClick={goToPreviousWeek}>
              <ChevronLeft />
            </IconButton>
            <Box textAlign="center">
              <Typography variant="h5" component="h2">
                {formatWeekRange()}
              </Typography>
              <Button size="small" onClick={goToCurrentWeek} sx={{ mt: 0.5 }}>
                Today
              </Button>
            </Box>
            <IconButton onClick={goToNextWeek}>
              <ChevronRight />
            </IconButton>
          </Stack>
        </Box>
        
        {loading ? (
          <Typography>Loading...</Typography>
        ) : (
          <WeekBoard
            weekStartDate={currentWeekStart}
            activities={activities}
            completions={completions}
            onToggleCompletion={handleToggleCompletion}
            onEditActivity={handleEditActivity}
            onDeleteActivity={handleDeleteActivity}
            onDeleteAllForDay={handleDeleteAllForDay}
          />
        )}
        
        <ActivityForm
          open={formOpen}
          onClose={() => setFormOpen(false)}
          onSave={handleSaveActivity}
          activity={editingActivity}
        />
      </Container>
    </>
  );
}

export default App;
