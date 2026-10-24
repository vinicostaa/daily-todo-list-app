import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import { db } from './db';
import { Activity, WeekCompletion } from './types';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Get all activities
app.get('/api/activities', (req, res) => {
  const data = db.getAll();
  res.json(data.activities);
});

// Create activity
app.post('/api/activities', (req, res) => {
  const { title, description, dayOfWeek } = req.body;
  
  if (!title || dayOfWeek === undefined) {
    return res.status(400).json({ error: 'Title and dayOfWeek are required' });
  }
  
  const data = db.getAll();
  const now = new Date().toISOString();
  
  const activity: Activity = {
    id: uuidv4(),
    title,
    description,
    dayOfWeek: Number(dayOfWeek),
    createdAt: now,
    updatedAt: now
  };
  
  data.activities.push(activity);
  db.save(data);
  
  res.status(201).json(activity);
});

// Update activity
app.put('/api/activities/:id', (req, res) => {
  const { id } = req.params;
  const { title, description, dayOfWeek } = req.body;
  
  const data = db.getAll();
  const index = data.activities.findIndex(a => a.id === id);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Activity not found' });
  }
  
  data.activities[index] = {
    ...data.activities[index],
    title: title !== undefined ? title : data.activities[index].title,
    description: description !== undefined ? description : data.activities[index].description,
    dayOfWeek: dayOfWeek !== undefined ? Number(dayOfWeek) : data.activities[index].dayOfWeek,
    updatedAt: new Date().toISOString()
  };
  
  db.save(data);
  res.json(data.activities[index]);
});

// Delete activity
app.delete('/api/activities/:id', (req, res) => {
  const { id } = req.params;
  const data = db.getAll();
  
  const index = data.activities.findIndex(a => a.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Activity not found' });
  }
  
  data.activities.splice(index, 1);
  // Also remove completions for this activity
  data.completions = data.completions.filter(c => c.activityId !== id);
  
  db.save(data);
  res.status(204).send();
});

// Delete all activities for a specific day of week
app.delete('/api/activities/day/:dayOfWeek', (req, res) => {
  const dayOfWeek = Number(req.params.dayOfWeek);
  
  if (isNaN(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) {
    return res.status(400).json({ error: 'Invalid dayOfWeek' });
  }
  
  const data = db.getAll();
  const toDeleteIds = data.activities
    .filter(a => a.dayOfWeek === dayOfWeek)
    .map(a => a.id);
  
  if (toDeleteIds.length === 0) {
    return res.status(204).send();
  }
  
  data.activities = data.activities.filter(a => a.dayOfWeek !== dayOfWeek);
  data.completions = data.completions.filter(c => !toDeleteIds.includes(c.activityId));
  
  db.save(data);
  res.status(204).send();
});

// Get completions for a specific week
app.get('/api/completions/:weekStartDate', (req, res) => {
  const { weekStartDate } = req.params;
  const data = db.getAll();
  const completions = data.completions.filter(c => c.weekStartDate === weekStartDate);
  res.json(completions);
});

// Toggle completion for an activity in a specific week
app.post('/api/completions/toggle', (req, res) => {
  const { activityId, weekStartDate } = req.body;
  
  if (!activityId || !weekStartDate) {
    return res.status(400).json({ error: 'activityId and weekStartDate are required' });
  }
  
  const data = db.getAll();
  const existingIndex = data.completions.findIndex(
    c => c.activityId === activityId && c.weekStartDate === weekStartDate
  );
  
  if (existingIndex !== -1) {
    // Toggle existing
    data.completions[existingIndex].completed = !data.completions[existingIndex].completed;
    if (data.completions[existingIndex].completed) {
      data.completions[existingIndex].completedAt = new Date().toISOString();
    } else {
      delete data.completions[existingIndex].completedAt;
    }
    db.save(data);
    res.json(data.completions[existingIndex]);
  } else {
    // Create new completion
    const completion: WeekCompletion = {
      id: uuidv4(),
      activityId,
      weekStartDate,
      completed: true,
      completedAt: new Date().toISOString()
    };
    data.completions.push(completion);
    db.save(data);
    res.status(201).json(completion);
  }
});

// Get all data
app.get('/api/all', (req, res) => {
  const data = db.getAll();
  res.json(data);
});

if (require.main === module && process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

export { app };
