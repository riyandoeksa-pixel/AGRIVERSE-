import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Calendar, 
  Tag, 
  CheckCircle2, 
  Circle, 
  Clock, 
  Bell,
  MoreVertical, 
  Filter, 
  Trash2, 
  AlertCircle,
  X,
  Droplets,
  Bug,
  Sprout,
  Settings,
  ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  collection, 
  addDoc, 
  onSnapshot, 
  query, 
  where, 
  orderBy, 
  updateDoc, 
  doc, 
  deleteDoc, 
  serverTimestamp 
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { Task } from '../types';

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'in-progress' | 'completed'>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | Task['category']>('all');
  
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium' as 'low' | 'medium' | 'high',
    dueDate: '',
    category: 'other' as 'irrigation' | 'pest' | 'harvest' | 'maintenance' | 'other',
    reminderAt: ''
  });

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'tasks'),
      where('userId', '==', auth.currentUser.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const taskList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Task[];
      setTasks(taskList);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !newTask.title) return;

    try {
      await addDoc(collection(db, 'tasks'), {
        ...newTask,
        reminderAt: newTask.reminderAt ? new Date(newTask.reminderAt) : null,
        status: 'pending',
        userId: auth.currentUser.uid,
        createdAt: serverTimestamp(),
      });
      setIsAdding(false);
      setNewTask({
        title: '',
        description: '',
        priority: 'medium',
        dueDate: '',
        category: 'other',
        reminderAt: ''
      });
    } catch (error) {
      console.error('Error adding task:', error);
    }
  };

  const toggleStatus = async (task: Task) => {
    const statusOrder: Task['status'][] = ['pending', 'in-progress', 'completed'];
    const currentIndex = statusOrder.indexOf(task.status);
    const nextStatus = statusOrder[(currentIndex + 1) % statusOrder.length];

    try {
      await updateDoc(doc(db, 'tasks', task.id), {
        status: nextStatus
      });
    } catch (error) {
      console.error('Error updating task status:', error);
    }
  };

  const deleteTask = async (taskId: string) => {
    try {
      await deleteDoc(doc(db, 'tasks', taskId));
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const categoryConfig: Record<string, { icon: React.ReactNode, label: string, color: string, bg: string, border: string }> = {
    irrigation: { 
      icon: <Droplets size={18} />, 
      label: 'Irrigation', 
      color: 'text-blue-600', 
      bg: 'bg-blue-50', 
      border: 'border-blue-100' 
    },
    pest: { 
      icon: <Bug size={18} />, 
      label: 'Pest Control', 
      color: 'text-rose-600', 
      bg: 'bg-rose-50', 
      border: 'border-rose-100' 
    },
    harvest: { 
      icon: <Sprout size={18} />, 
      label: 'Harvest', 
      color: 'text-emerald-600', 
      bg: 'bg-emerald-50', 
      border: 'border-emerald-100' 
    },
    maintenance: { 
      icon: <Settings size={18} />, 
      label: 'Maintenance', 
      color: 'text-amber-600', 
      bg: 'bg-amber-50', 
      border: 'border-amber-100' 
    },
    other: { 
      icon: <Tag size={18} />, 
      label: 'Other', 
      color: 'text-stone-600', 
      bg: 'bg-stone-50', 
      border: 'border-stone-100' 
    }
  };

  const filteredTasks = tasks.filter(t => {
    const statusMatch = filter === 'all' || t.status === filter;
    const categoryMatch = categoryFilter === 'all' || t.category === categoryFilter;
    return statusMatch && categoryMatch;
  });

  const getCategoryIcon = (category: string) => {
    return categoryConfig[category]?.icon || <Tag size={16} />;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-rose-50 text-rose-700 border-rose-100';
      case 'medium': return 'bg-amber-50 text-amber-700 border-amber-100';
      default: return 'bg-emerald-50 text-emerald-700 border-emerald-100';
    }
  };

  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    irrigation: true,
    pest: true,
    harvest: true,
    maintenance: true,
    other: true
  });

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => ({
      ...prev,
      [category]: !prev[category]
    }));
  };

  const tasksByCategory = filteredTasks.reduce((acc, task) => {
    if (!acc[task.category]) acc[task.category] = [];
    acc[task.category].push(task);
    return acc;
  }, {} as Record<string, Task[]>);

  const categoryLabels = Object.fromEntries(
    Object.entries(categoryConfig).map(([key, val]) => [key, val.label])
  );

  const categoriesOrder = ['irrigation', 'pest', 'harvest', 'maintenance', 'other'];

  // ... rest of the component ...

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="headline-md text-primary">Farm Tasks</h2>
          <p className="text-sm text-on-surface-variant font-medium">Coordinate your daily agricultural operations</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-primary text-white flex items-center gap-2 px-6 py-3 rounded-2xl shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all font-bold"
        >
          <Plus size={20} />
          New Task
        </button>
      </div>

      {/* Filters */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-black text-on-surface-variant uppercase tracking-[0.2em] opacity-50">Status</span>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 flex-1">
            {(['all', 'pending', 'in-progress', 'completed'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest whitespace-nowrap transition-all border ${
                  filter === f 
                    ? 'bg-primary text-white border-primary shadow-sm' 
                    : 'bg-white border-stone-200 text-on-surface-variant hover:border-primary'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[10px] font-black text-on-surface-variant uppercase tracking-[0.2em] opacity-50">Topic</span>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 flex-1">
            <button
              onClick={() => setCategoryFilter('all')}
              className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest whitespace-nowrap transition-all border ${
                categoryFilter === 'all' 
                  ? 'bg-secondary text-white border-secondary shadow-sm' 
                  : 'bg-white border-stone-200 text-on-surface-variant hover:border-secondary'
              }`}
            >
              All Topics
            </button>
            {(['irrigation', 'pest', 'harvest', 'maintenance', 'other'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest whitespace-nowrap transition-all border flex items-center gap-2 ${
                  categoryFilter === cat 
                    ? 'bg-secondary text-white border-secondary shadow-sm' 
                    : 'bg-white border-stone-200 text-on-surface-variant hover:border-secondary'
                }`}
              >
                {getCategoryIcon(cat)}
                {categoryLabels[cat]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-8">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="text-center py-20 bg-surface-container-low rounded-3xl border border-dashed border-stone-300">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 text-stone-300">
              <CheckCircle2 size={32} />
            </div>
            <h3 className="font-bold text-lg text-primary">No tasks found</h3>
            <p className="text-sm text-on-surface-variant mt-1">Great job! All your farm operations are up to date.</p>
          </div>
        ) : (
          categoriesOrder.map((cat) => {
            const categoryTasks = tasksByCategory[cat] || [];
            if (categoryTasks.length === 0) return null;
            const isExpanded = expandedCategories[cat];

            return (
              <div key={cat} className="space-y-4">
                <button 
                  onClick={() => toggleCategory(cat)}
                  className="w-full flex items-center justify-between p-2 hover:bg-surface-container rounded-xl transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                      {getCategoryIcon(cat)}
                    </div>
                    <h3 className="font-black text-[12px] uppercase tracking-widest text-primary-fixed-dim group-hover:text-primary transition-colors">
                      {categoryLabels[cat]} ({categoryTasks.length})
                    </h3>
                  </div>
                  <motion.div
                    animate={{ rotate: isExpanded ? 0 : -90 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronDown size={20} className="text-on-surface-variant opacity-50" />
                  </motion.div>
                </button>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden space-y-3 px-1"
                    >
                      {categoryTasks.map((task) => (
                        <motion.div
                          key={task.id}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="agri-card group flex items-start gap-4 hover:border-primary/30 transition-all cursor-pointer relative"
                          onClick={() => toggleStatus(task)}
                        >
                          <button className={`mt-1 transition-colors ${
                            task.status === 'completed' ? 'text-primary' : 'text-stone-300'
                          }`}>
                            {task.status === 'completed' ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                          </button>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1.5">
                              <div className="flex items-center gap-2">
                                <span className={`text-[9px] font-black uppercase tracking-[0.15em] px-2 py-0.5 rounded-md border ${getPriorityColor(task.priority)}`}>
                                  {task.priority}
                                </span>
                              </div>
                            </div>
                            <h4 className={`font-bold text-base leading-tight ${task.status === 'completed' ? 'line-through opacity-50' : 'text-primary'}`}>
                              {task.title}
                            </h4>
                            {task.description && (
                              <p className="text-sm text-on-surface-variant mt-1 line-clamp-2 leading-relaxed font-medium">
                                {task.description}
                              </p>
                            )}
                            <div className="flex items-center gap-4 mt-3">
                              <div className="flex items-center gap-1.5 text-[11px] font-bold text-on-surface-variant">
                                <Calendar size={14} className="opacity-50 text-primary" />
                                {task.dueDate}
                              </div>
                              {task.reminderAt && (
                                <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                                  <Bell size={12} className="text-emerald-500" />
                                  {new Date(task.reminderAt).toLocaleString([], { 
                                    month: 'short', 
                                    day: 'numeric', 
                                    hour: '2-digit', 
                                    minute: '2-digit' 
                                  })}
                                </div>
                              )}
                              {task.status === 'in-progress' && (
                                <div className="flex items-center gap-1.5 text-[11px] font-black text-amber-600 uppercase tracking-tighter">
                                  <Clock size={14} className="animate-pulse" />
                                  Active
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteTask(task.id);
                              }}
                              className="p-2 text-stone-400 hover:text-error hover:bg-error/5 rounded-lg transition-all"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })
        )}
      </div>

      {/* Add Task Modal */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAdding(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 400 }}
              className="relative w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl p-6 overflow-hidden"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="headline-sm text-primary">Schedule New Operation</h3>
                <button 
                  onClick={() => setIsAdding(false)}
                  className="p-2 hover:bg-surface-container rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleCreateTask} className="space-y-4">
                <div>
                  <label className="label-caps mb-2 block text-on-surface-variant">Task Title</label>
                  <input 
                    autoFocus
                    required
                    type="text" 
                    placeholder="e.g. Irrigate West Sector" 
                    className="w-full bg-surface-container-low border border-stone-200 rounded-xl px-4 py-3 font-bold text-primary focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                    value={newTask.title}
                    onChange={e => setNewTask({...newTask, title: e.target.value})}
                  />
                </div>

                <div>
                  <label className="label-caps mb-2 block text-on-surface-variant">Description (Optional)</label>
                  <textarea 
                    rows={3}
                    placeholder="Provide details about the operation..." 
                    className="w-full bg-surface-container-low border border-stone-200 rounded-xl px-4 py-3 font-medium text-sm text-on-surface focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none resize-none"
                    value={newTask.description}
                    onChange={e => setNewTask({...newTask, description: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label-caps mb-2 block text-on-surface-variant">Priority</label>
                    <select 
                      className="w-full bg-surface-container-low border border-stone-200 rounded-xl px-4 py-3 font-bold text-sm text-primary outline-none"
                      value={newTask.priority}
                      onChange={e => setNewTask({...newTask, priority: e.target.value as any})}
                    >
                      <option value="low">Low Priority</option>
                      <option value="medium">Medium Priority</option>
                      <option value="high">High Priority</option>
                    </select>
                  </div>
                  <div>
                    <label className="label-caps mb-2 block text-on-surface-variant">Due Date</label>
                    <input 
                      required
                      type="date" 
                      className="w-full bg-surface-container-low border border-stone-200 rounded-xl px-4 py-3 font-bold text-sm text-primary outline-none"
                      value={newTask.dueDate}
                      onChange={e => setNewTask({...newTask, dueDate: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label-caps mb-2 block text-on-surface-variant">Reminder (Optional)</label>
                    <input 
                      type="datetime-local" 
                      className="w-full bg-surface-container-low border border-stone-200 rounded-xl px-4 py-3 font-bold text-sm text-primary outline-none"
                      value={newTask.reminderAt}
                      onChange={e => setNewTask({...newTask, reminderAt: e.target.value})}
                    />
                  </div>
                  <div className="flex items-end pb-1">
                    <p className="text-[10px] text-on-surface-variant leading-tight opacity-60 font-medium">
                      Receive an alert when it's time to start this operation.
                    </p>
                  </div>
                </div>

                <div>
                  <label className="label-caps mb-3 block text-on-surface-variant">Category</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {categoriesOrder.map(catKey => {
                      const config = categoryConfig[catKey];
                      const isSelected = newTask.category === catKey;
                      
                      return (
                        <button
                          key={catKey}
                          type="button"
                          onClick={() => setNewTask({...newTask, category: catKey as any})}
                          className={`relative p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 group ${
                            isSelected 
                              ? `${config.bg} ${config.border} ${config.color} scale-105 shadow-md` 
                              : 'bg-white border-stone-100 text-stone-400 hover:border-stone-200'
                          }`}
                        >
                          <div className={`p-2 rounded-xl transition-colors ${
                            isSelected ? 'bg-white shadow-sm' : 'bg-stone-50 group-hover:bg-stone-100'
                          }`}>
                            {config.icon}
                          </div>
                          <span className="text-[10px] font-black uppercase tracking-wider">
                            {config.label}
                          </span>
                          
                          {isSelected && (
                            <motion.div 
                              layoutId="active-cat"
                              className="absolute -top-2 -right-2 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center shadow-lg border-2 border-white"
                            >
                              <CheckCircle2 size={14} />
                            </motion.div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full py-4 bg-primary text-white rounded-2xl font-black text-sm uppercase tracking-widest mt-4 shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
                >
                  Confirm Operation
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
