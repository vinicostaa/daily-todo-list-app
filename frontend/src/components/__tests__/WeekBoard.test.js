import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import WeekBoard from '../WeekBoard';

const mockWeekStartDate = '2026-10-19'; // Monday
const mockActivities = [
  { id: '1', title: 'Gym', dayOfWeek: 1, description: 'Morning workout' },
  { id: '2', title: 'Read', dayOfWeek: 1 },
  { id: '3', title: 'Call', dayOfWeek: 2 }
];
const mockCompletions = [
  { id: 'c1', activityId: '1', weekStartDate: mockWeekStartDate, completed: true }
];

describe('WeekBoard', () => {
  const defaultProps = {
    weekStartDate: mockWeekStartDate,
    activities: mockActivities,
    completions: mockCompletions,
    onToggleCompletion: jest.fn(),
    onEditActivity: jest.fn(),
    onDeleteActivity: jest.fn(),
    onDeleteAllForDay: jest.fn()
  };

  beforeEach(() => {
    jest.clearAllMocks();
    window.confirm = jest.fn();
  });

  it('renders all days of the week', () => {
    render(<WeekBoard {...defaultProps} />);
    expect(screen.getByText('Monday')).toBeInTheDocument();
    expect(screen.getByText('Tuesday')).toBeInTheDocument();
    expect(screen.getByText('Wednesday')).toBeInTheDocument();
    expect(screen.getByText('Thursday')).toBeInTheDocument();
    expect(screen.getByText('Friday')).toBeInTheDocument();
    expect(screen.getByText('Saturday')).toBeInTheDocument();
    expect(screen.getByText('Sunday')).toBeInTheDocument();
  });

  it('shows activities for correct days', () => {
    render(<WeekBoard {...defaultProps} />);
    expect(screen.getByText('Gym')).toBeInTheDocument();
    expect(screen.getByText('Read')).toBeInTheDocument();
    expect(screen.getByText('Call')).toBeInTheDocument();
  });

  it('shows delete-all button only for days with activities', () => {
    render(<WeekBoard {...defaultProps} />);
    // Monday and Tuesday have activities, others don't
    const deleteSweepButtons = screen.getAllByTitle('Delete all activities for this day');
    expect(deleteSweepButtons).toHaveLength(2); // Monday and Tuesday
  });

  it('calls onDeleteAllForDay when confirmed', () => {
    window.confirm = jest.fn(() => true);
    render(<WeekBoard {...defaultProps} />);
    
    const deleteSweepButtons = screen.getAllByTitle('Delete all activities for this day');
    fireEvent.click(deleteSweepButtons[0]); // Click for Monday (first day with activities)
    
    expect(window.confirm).toHaveBeenCalledWith('Delete all activities for Monday?');
    expect(defaultProps.onDeleteAllForDay).toHaveBeenCalledWith(1); // Monday is dayOfWeek 1
  });

  it('does not call onDeleteAllForDay when cancelled', () => {
    window.confirm = jest.fn(() => false);
    render(<WeekBoard {...defaultProps} />);
    
    const deleteSweepButtons = screen.getAllByTitle('Delete all activities for this day');
    fireEvent.click(deleteSweepButtons[0]);
    
    expect(window.confirm).toHaveBeenCalled();
    expect(defaultProps.onDeleteAllForDay).not.toHaveBeenCalled();
  });

  it('does not show delete-all button for empty days', () => {
    render(<WeekBoard {...defaultProps} />);
    // Wednesday through Sunday have no activities
    expect(screen.getAllByText('No activities')).toHaveLength(5);
    // Only 2 delete buttons for Mon and Tue
    const deleteSweepButtons = screen.getAllByTitle('Delete all activities for this day');
    expect(deleteSweepButtons).toHaveLength(2);
  });

  it('calls onToggleCompletion when checkbox clicked', () => {
    render(<WeekBoard {...defaultProps} />);
    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);
    expect(defaultProps.onToggleCompletion).toHaveBeenCalledWith('1');
  });

  it('calls onEditActivity when edit button clicked', () => {
    render(<WeekBoard {...defaultProps} />);
    const editIcons = screen.getAllByTestId('EditIcon');
    fireEvent.click(editIcons[0].closest('button'));
    expect(defaultProps.onEditActivity).toHaveBeenCalledWith(mockActivities[0]);
  });

  it('marks completed activities with strikethrough', () => {
    render(<WeekBoard {...defaultProps} />);
    const gymTitle = screen.getByText('Gym');
    expect(gymTitle).toHaveStyle('text-decoration: line-through');
  });
});
