import { useState, useEffect } from 'react';
import { CheckCircle2, Circle, Target, Calendar, TrendingUp } from 'lucide-react';
import { Button } from './Button';
import { Modal } from './Modal';
import { Input } from './Input';

interface Goal {
  id: string;
  type: 'daily' | 'weekly' | 'monthly';
  title: string;
  target: number;
  current: number;
  completed: boolean;
}

export function GoalsView() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newGoal, setNewGoal] = useState({ type: 'daily' as const, title: '', target: 0 });

  useEffect(() => {
    loadGoals();
  }, []);

  const loadGoals = () => {
    // Load from localStorage for now (can be migrated to Supabase later)
    const saved = localStorage.getItem('crm_goals');
    if (saved) {
      setGoals(JSON.parse(saved));
    } else {
      // Initialize with default goals
      const defaultGoals: Goal[] = [
        { id: '1', type: 'daily', title: 'Add 10 leads', target: 10, current: 0, completed: false },
        { id: '2', type: 'daily', title: 'Send 10 outreach messages', target: 10, current: 0, completed: false },
        { id: '3', type: 'daily', title: 'Complete all follow-ups', target: 1, current: 0, completed: false },
        { id: '4', type: 'daily', title: 'Book 1 call', target: 1, current: 0, completed: false },
        { id: '5', type: 'daily', title: 'Update CRM daily', target: 1, current: 0, completed: false },
        { id: '6', type: 'weekly', title: 'Add 50 new leads', target: 50, current: 0, completed: false },
        { id: '7', type: 'weekly', title: 'Send 100 outreach messages', target: 100, current: 0, completed: false },
        { id: '8', type: 'weekly', title: 'Get 10 replies', target: 10, current: 0, completed: false },
        { id: '9', type: 'weekly', title: 'Schedule 3-5 calls', target: 5, current: 0, completed: false },
        { id: '10', type: 'weekly', title: 'Close 1 client', target: 1, current: 0, completed: false },
      ];
      setGoals(defaultGoals);
      saveGoals(defaultGoals);
    }
  };

  const saveGoals = (goalsToSave: Goal[]) => {
    localStorage.setItem('crm_goals', JSON.stringify(goalsToSave));
  };

  const handleAddGoal = () => {
    const goal: Goal = {
      id: Date.now().toString(),
      ...newGoal,
      current: 0,
      completed: false,
    };
    const updated = [...goals, goal];
    setGoals(updated);
    saveGoals(updated);
    setShowAddModal(false);
    setNewGoal({ type: 'daily', title: '', target: 0 });
  };

  const handleUpdateGoal = (id: string, updates: Partial<Goal>) => {
    const updated = goals.map(g => g.id === id ? { ...g, ...updates } : g);
    setGoals(updated);
    saveGoals(updated);
  };

  const handleIncrement = (id: string) => {
    const goal = goals.find(g => g.id === id);
    if (goal) {
      const newCurrent = goal.current + 1;
      handleUpdateGoal(id, {
        current: newCurrent,
        completed: newCurrent >= goal.target,
      });
    }
  };

  const handleResetWeekly = () => {
    if (confirm('Reset all weekly goals? This will set current values to 0.')) {
      const updated = goals.map(g =>
        g.type === 'weekly' ? { ...g, current: 0, completed: false } : g
      );
      setGoals(updated);
      saveGoals(updated);
    }
  };

  const dailyGoals = goals.filter(g => g.type === 'daily');
  const weeklyGoals = goals.filter(g => g.type === 'weekly');
  const monthlyGoals = goals.filter(g => g.type === 'monthly');

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Goals & Targets</h1>
          <p className="text-gray-600">Track your daily, weekly, and monthly goals</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Daily Goals */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                Daily Goals
              </h2>
            </div>
            <div className="space-y-3">
              {dailyGoals.map((goal) => (
                <div
                  key={goal.id}
                  className={`p-4 rounded-lg border ${
                    goal.completed
                      ? 'bg-green-50 border-green-200'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        {goal.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-green-600" />
                        ) : (
                          <Circle className="w-5 h-5 text-gray-400" />
                        )}
                        <span className={`font-medium ${goal.completed ? 'text-green-900' : 'text-gray-900'}`}>
                          {goal.title}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600 ml-7">
                        {goal.current} / {goal.target}
                      </div>
                    </div>
                    {!goal.completed && (
                      <Button
                        size="sm"
                        onClick={() => handleIncrement(goal.id)}
                        className="ml-2"
                      >
                        +1
                      </Button>
                    )}
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 ml-7">
                    <div
                      className={`h-2 rounded-full ${
                        goal.completed ? 'bg-green-600' : 'bg-blue-600'
                      }`}
                      style={{ width: `${Math.min((goal.current / goal.target) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Weekly Goals */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                <Target className="w-5 h-5 text-purple-600" />
                Weekly Goals
              </h2>
              <Button size="sm" variant="secondary" onClick={handleResetWeekly}>
                Reset
              </Button>
            </div>
            <div className="space-y-3">
              {weeklyGoals.map((goal) => (
                <div
                  key={goal.id}
                  className={`p-4 rounded-lg border ${
                    goal.completed
                      ? 'bg-green-50 border-green-200'
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        {goal.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-green-600" />
                        ) : (
                          <Circle className="w-5 h-5 text-gray-400" />
                        )}
                        <span className={`font-medium ${goal.completed ? 'text-green-900' : 'text-gray-900'}`}>
                          {goal.title}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600 ml-7">
                        {goal.current} / {goal.target}
                      </div>
                    </div>
                    {!goal.completed && (
                      <Button
                        size="sm"
                        onClick={() => handleIncrement(goal.id)}
                        className="ml-2"
                      >
                        +1
                      </Button>
                    )}
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 ml-7">
                    <div
                      className={`h-2 rounded-full ${
                        goal.completed ? 'bg-green-600' : 'bg-purple-600'
                      }`}
                      style={{ width: `${Math.min((goal.current / goal.target) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Monthly Goals */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-orange-600" />
                Monthly Goals
              </h2>
            </div>
            {monthlyGoals.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p className="mb-4">No monthly goals set yet</p>
                <Button onClick={() => setShowAddModal(true)} size="sm">
                  Add Monthly Goal
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {monthlyGoals.map((goal) => (
                  <div
                    key={goal.id}
                    className={`p-4 rounded-lg border ${
                      goal.completed
                        ? 'bg-green-50 border-green-200'
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          {goal.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-green-600" />
                          ) : (
                            <Circle className="w-5 h-5 text-gray-400" />
                          )}
                          <span className={`font-medium ${goal.completed ? 'text-green-900' : 'text-gray-900'}`}>
                            {goal.title}
                          </span>
                        </div>
                        <div className="text-sm text-gray-600 ml-7">
                          {goal.current} / {goal.target}
                        </div>
                      </div>
                      {!goal.completed && (
                        <Button
                          size="sm"
                          onClick={() => handleIncrement(goal.id)}
                          className="ml-2"
                        >
                          +1
                        </Button>
                      )}
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 ml-7">
                      <div
                        className={`h-2 rounded-full ${
                          goal.completed ? 'bg-green-600' : 'bg-orange-600'
                        }`}
                        style={{ width: `${Math.min((goal.current / goal.target) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <Button onClick={() => setShowAddModal(true)}>
            Add Custom Goal
          </Button>
        </div>
      </div>

      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setNewGoal({ type: 'daily', title: '', target: 0 });
        }}
        title="Add New Goal"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Goal Type</label>
            <select
              value={newGoal.type}
              onChange={(e) => setNewGoal({ ...newGoal, type: e.target.value as any })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
          <Input
            label="Goal Title"
            value={newGoal.title}
            onChange={(value) => setNewGoal({ ...newGoal, title: value })}
            placeholder="e.g., Revenue target"
            required
          />
          <Input
            label="Target Value"
            value={newGoal.target.toString()}
            onChange={(value) => setNewGoal({ ...newGoal, target: parseInt(value) || 0 })}
            type="number"
            required
          />
          <div className="flex gap-2 justify-end mt-6">
            <Button
              variant="secondary"
              onClick={() => {
                setShowAddModal(false);
                setNewGoal({ type: 'daily', title: '', target: 0 });
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleAddGoal}>Add Goal</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

