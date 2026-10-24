import React from 'react';
import {
  Grid,
  Card,
  CardHeader,
  CardContent,
  List,
  ListItem,
  Checkbox,
  IconButton,
  Typography,
  Box,
  Stack
} from '@mui/material';
import { Edit as EditIcon, Delete as DeleteIcon, DeleteSweep as DeleteSweepIcon } from '@mui/icons-material';
import { getWeekDays, formatDisplayDate } from '../utils/dateUtils';

const WeekBoard = ({ weekStartDate, activities, completions, onToggleCompletion, onEditActivity, onDeleteActivity, onDeleteAllForDay }) => {
  const weekDays = getWeekDays(weekStartDate);
  
  const getActivitiesForDay = (dayOfWeek) => {
    return activities.filter(activity => activity.dayOfWeek === dayOfWeek);
  };
  
  const isCompleted = (activityId) => {
    const completion = completions.find(c => c.activityId === activityId);
    return completion ? completion.completed : false;
  };
  
  const handleDeleteAllForDay = (day) => {
    const dayActivities = getActivitiesForDay(day.dayOfWeek);
    if (dayActivities.length === 0) return;
    if (window.confirm(`Delete all activities for ${day.name}?`)) {
      onDeleteAllForDay && onDeleteAllForDay(day.dayOfWeek);
    }
  };
  
  return (
    <Grid container spacing={2}>
      {weekDays.map((day) => {
        const dayActivities = getActivitiesForDay(day.dayOfWeek);
        return (
          <Grid item xs={12} sm={6} md={4} lg={12/7} key={day.date}>
            <Card sx={{ height: '100%' }}>
              <CardHeader
                title={day.name}
                subheader={formatDisplayDate(day.date)}
                action={
                  dayActivities.length > 0 ? (
                    <IconButton
                      size="small"
                      onClick={() => handleDeleteAllForDay(day)}
                      title="Delete all activities for this day"
                    >
                      <DeleteSweepIcon fontSize="small" />
                    </IconButton>
                  ) : null
                }
                sx={{ pb: 1 }}
              />
              <CardContent sx={{ pt: 0 }}>
                {dayActivities.length === 0 ? (
                  <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                    No activities
                  </Typography>
                ) : (
                  <List dense disablePadding>
                    {dayActivities.map((activity) => (
                      <ListItem
                        key={activity.id}
                        sx={{
                          px: 0,
                          py: 1,
                          flexDirection: 'column',
                          alignItems: 'flex-start',
                          borderBottom: '1px solid',
                          borderColor: 'divider',
                          '&:last-child': {
                            borderBottom: 'none'
                          }
                        }}
                      >
                        <Box sx={{ display: 'flex', width: '100%', alignItems: 'flex-start' }}>
                          <Checkbox
                            checked={isCompleted(activity.id)}
                            onChange={() => onToggleCompletion(activity.id)}
                            size="small"
                            sx={{ p: 0.5, mr: 1 }}
                          />
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography
                              variant="body2"
                              sx={{
                                textDecoration: isCompleted(activity.id) ? 'line-through' : 'none',
                                color: isCompleted(activity.id) ? 'text.secondary' : 'text.primary',
                                wordBreak: 'break-word'
                              }}
                            >
                              {activity.title}
                            </Typography>
                            {activity.description && (
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{
                                  textDecoration: isCompleted(activity.id) ? 'line-through' : 'none',
                                  display: 'block',
                                  wordBreak: 'break-word'
                                }}
                              >
                                {activity.description}
                              </Typography>
                            )}
                          </Box>
                        </Box>
                        <Stack direction="row" spacing={0} sx={{ ml: 4, mt: 0.5 }}>
                          <IconButton
                            size="small"
                            onClick={() => onEditActivity(activity)}
                            sx={{ p: 0.5 }}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => onDeleteActivity(activity.id)}
                            sx={{ p: 0.5 }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Stack>
                      </ListItem>
                    ))}
                  </List>
                )}
              </CardContent>
            </Card>
          </Grid>
        );
      })}
    </Grid>
  );
};

export default WeekBoard;
