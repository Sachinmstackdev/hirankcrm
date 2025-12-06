import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Plus, Check, Trash2 } from 'lucide-react';
import { followUpService, FollowUp } from '../services/followUpService';
import { Button } from './Button';
import { Modal } from './Modal';
import { Input } from './Input';

interface CalendarProps {
  nicheId: string;
}

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
                 'July', 'August', 'September', 'October', 'November', 'December'];

export function Calendar({ nicheId }: CalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedFollowUp, setSelectedFollowUp] = useState<FollowUp | null>(null);
  const [newFollowUp, setNewFollowUp] = useState({ title: '', notes: '' });
  const [loading, setLoading] = useState(true);
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');

  useEffect(() => {
    loadFollowUps();
  }, [nicheId, currentDate]);

  const loadFollowUps = async () => {
    try {
      setLoading(true);
      const data = await followUpService.getByNiche(nicheId);
      setFollowUps(data);
    } catch (error) {
      console.error('Error loading follow-ups:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const formatDateForDb = (year: number, month: number, day: number) => {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  const getFollowUpsForDate = (date: string) => {
    return followUps.filter(fu => fu.follow_up_date === date && !fu.completed);
  };

  const getCompletedFollowUpsForDate = (date: string) => {
    return followUps.filter(fu => fu.follow_up_date === date && fu.completed);
  };

  const handleCreateFollowUp = async () => {
    if (!selectedDate || !newFollowUp.title.trim()) return;

    try {
      await followUpService.create({
        niche_id: nicheId,
        sheet_id: '',
        row_id: '',
        follow_up_date: selectedDate,
        title: newFollowUp.title.trim(),
        notes: newFollowUp.notes.trim() || null,
        completed: false,
        priority,
      });
      await loadFollowUps();
      setShowCreateModal(false);
      setNewFollowUp({ title: '', notes: '' });
      setPriority('medium');
    } catch (error) {
      console.error('Error creating follow-up:', error);
      alert('Failed to create follow-up');
    }
  };

  const handleMarkComplete = async (followUpId: string) => {
    try {
      await followUpService.markComplete(followUpId);
      await loadFollowUps();
    } catch (error) {
      console.error('Error marking complete:', error);
    }
  };

  const handleDelete = async (followUpId: string) => {
    if (!confirm('Delete this follow-up?')) return;

    try {
      await followUpService.delete(followUpId);
      await loadFollowUps();
    } catch (error) {
      console.error('Error deleting follow-up:', error);
    }
  };

  const days = [];
  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);

  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }

  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const today = new Date();
  const isCurrentMonth = currentDate.getFullYear() === today.getFullYear() &&
                          currentDate.getMonth() === today.getMonth();
  const todayDate = today.getDate();

  if (loading) {
    return <div className="flex items-center justify-center h-96"><p className="text-gray-500">Loading calendar...</p></div>;
  }

  return (
    <div className="h-full flex flex-col bg-white p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            {MONTHS[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h2>
          <div className="flex gap-2">
            <button
              onClick={handlePrevMonth}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 mb-2">
          {DAYS_OF_WEEK.map(day => (
            <div key={day} className="text-center font-semibold text-gray-600 py-2 text-sm">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {days.map((day, index) => {
            const dateStr = day ? formatDateForDb(currentDate.getFullYear(), currentDate.getMonth(), day) : null;
            const dayFollowUps = dateStr ? getFollowUpsForDate(dateStr) : [];
            const completedFollowUps = dateStr ? getCompletedFollowUpsForDate(dateStr) : [];
            const hasFollowUps = dayFollowUps.length > 0 || completedFollowUps.length > 0;
            const isToday = isCurrentMonth && day === todayDate;
            const isOverdue = dateStr && isCurrentMonth && day < todayDate && dayFollowUps.length > 0;

            return (
              <div
                key={index}
                onClick={() => day && dateStr && setSelectedDate(dateStr)}
                className={`min-h-24 p-2 rounded-lg border-2 transition-colors cursor-pointer ${
                  day
                    ? selectedDate === dateStr
                      ? 'border-blue-500 bg-blue-50'
                      : isToday
                      ? 'border-green-300 bg-green-50'
                      : isOverdue
                      ? 'border-red-300 bg-red-50'
                      : hasFollowUps
                      ? 'border-yellow-300 bg-yellow-50'
                      : 'border-gray-200 hover:border-gray-300'
                    : 'border-gray-100 bg-gray-50'
                }`}
              >
                {day && (
                  <>
                    <div className={`text-sm font-semibold ${
                      isToday ? 'text-green-700' : isOverdue ? 'text-red-700' : 'text-gray-900'
                    }`}>
                      {day}
                    </div>
                    {(dayFollowUps.length > 0 || completedFollowUps.length > 0) && (
                      <div className="mt-1 space-y-1">
                        {dayFollowUps.map(fu => (
                          <div
                            key={fu.id}
                            className={`text-xs px-1.5 py-0.5 rounded bg-blue-200 text-blue-900 truncate cursor-default hover:bg-blue-300 ${
                              fu.priority === 'high' ? 'font-semibold' : ''
                            }`}
                            title={fu.title}
                          >
                            {fu.title}
                          </div>
                        ))}
                        {completedFollowUps.length > 0 && (
                          <div className="text-xs px-1.5 py-0.5 text-gray-500">
                            {completedFollowUps.length} completed
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {selectedDate && (
        <div className="flex-1 border-t pt-4 overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              {new Date(selectedDate).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </h3>
            <Button
              onClick={() => setShowCreateModal(true)}
              size="sm"
              className="flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              Add Follow-up
            </Button>
          </div>

          <div className="space-y-2">
            {getFollowUpsForDate(selectedDate).length === 0 && getCompletedFollowUpsForDate(selectedDate).length === 0 ? (
              <p className="text-sm text-gray-500">No follow-ups scheduled for this date</p>
            ) : (
              <>
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Pending</h4>
                  <div className="space-y-2">
                    {getFollowUpsForDate(selectedDate).map(fu => (
                      <div key={fu.id} className="bg-blue-50 border border-blue-200 rounded p-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-semibold text-gray-900">{fu.title}</h4>
                              <span className={`text-xs px-2 py-0.5 rounded-full ${
                                fu.priority === 'high' ? 'bg-red-100 text-red-700' :
                                fu.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                                'bg-green-100 text-green-700'
                              }`}>
                                {fu.priority}
                              </span>
                            </div>
                            {fu.notes && <p className="text-sm text-gray-600 mt-1">{fu.notes}</p>}
                          </div>
                          <div className="flex gap-1 ml-2">
                            <button
                              onClick={() => handleMarkComplete(fu.id)}
                              className="p-1 text-green-600 hover:bg-green-100 rounded transition-colors"
                              title="Mark complete"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(fu.id)}
                              className="p-1 text-red-600 hover:bg-red-100 rounded transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {getCompletedFollowUpsForDate(selectedDate).length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2 mt-4">Completed</h4>
                    <div className="space-y-2">
                      {getCompletedFollowUpsForDate(selectedDate).map(fu => (
                        <div key={fu.id} className="bg-gray-100 border border-gray-200 rounded p-3 opacity-75">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-600 line-through">{fu.title}</h4>
                              {fu.notes && <p className="text-sm text-gray-500 mt-1 line-through">{fu.notes}</p>}
                            </div>
                            <button
                              onClick={() => handleDelete(fu.id)}
                              className="p-1 text-red-600 hover:bg-red-100 rounded transition-colors ml-2"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title={`Create Follow-up for ${selectedDate ? new Date(selectedDate).toLocaleDateString() : ''}`}
      >
        <form onSubmit={(e) => { e.preventDefault(); handleCreateFollowUp(); }}>
          <Input
            label="Title"
            value={newFollowUp.title}
            onChange={(val) => setNewFollowUp({...newFollowUp, title: val})}
            placeholder="e.g., Call client to discuss proposal"
            required
          />
          <Input
            label="Notes"
            value={newFollowUp.notes}
            onChange={(val) => setNewFollowUp({...newFollowUp, notes: val})}
            placeholder="Additional details..."
            textarea
            rows={3}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div className="flex gap-2 justify-end mt-4">
            <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Follow-up</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
