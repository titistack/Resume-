import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  mockActivities,
  mockCustomers,
  mockNotifications,
  mockOrders,
  mockProducts,
  mockProfile,
  mockProjects,
  mockTasks,
  mockTeam,
  mockTransactions,
} from '../data/mockData';

const DataContext = createContext(null);

const readJSON = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const uid = (prefix) => `${prefix}-${Date.now().toString(36)}${Math.floor(Math.random() * 90 + 10)}`;

const DEFAULT_PREFS = {
  email: true,
  inApp: true,
  orders: true,
  projects: false,
  marketing: false,
};

export function DataProvider({ children }) {
  const [customers, setCustomers] = useState(mockCustomers);
  const [products, setProducts] = useState(mockProducts);
  const [orders, setOrders] = useState(mockOrders);
  const [transactions, setTransactions] = useState(mockTransactions);
  const [projects, setProjects] = useState(mockProjects);
  const [tasks, setTasks] = useState(mockTasks);
  const [team, setTeam] = useState(mockTeam);
  const [notifications, setNotifications] = useState(mockNotifications);
  const [activities] = useState(mockActivities);
  const [profile, setProfile] = useState(() => ({ ...mockProfile, ...readJSON('orbit.profile', {}) }));
  const [notificationPrefs, setNotificationPrefs] = useState(() => ({ ...DEFAULT_PREFS, ...readJSON('orbit.notifications', {}) }));
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 650);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    localStorage.setItem('orbit.profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('orbit.notifications', JSON.stringify(notificationPrefs));
  }, [notificationPrefs]);

  /* Customers */
  const addCustomer = useCallback((data) => {
    const record = {
      id: uid('cus'),
      joined: new Date().toISOString(),
      orders: 0,
      spent: 0,
      tone: Math.floor(Math.random() * 6),
      status: 'active',
      ...data,
    };
    setCustomers((current) => [record, ...current]);
    return record;
  }, []);
  const updateCustomer = useCallback((id, data) => {
    setCustomers((current) => current.map((item) => (item.id === id ? { ...item, ...data } : item)));
  }, []);
  const deleteCustomer = useCallback((id) => {
    setCustomers((current) => current.filter((item) => item.id !== id));
  }, []);

  /* Products */
  const addProduct = useCallback((data) => {
    const record = {
      id: uid('prd'),
      createdAt: new Date().toISOString(),
      sold: 0,
      tone: Math.floor(Math.random() * 6),
      ...data,
    };
    setProducts((current) => [record, ...current]);
    return record;
  }, []);
  const updateProduct = useCallback((id, data) => {
    setProducts((current) => current.map((item) => (item.id === id ? { ...item, ...data } : item)));
  }, []);
  const deleteProduct = useCallback((id) => {
    setProducts((current) => current.filter((item) => item.id !== id));
  }, []);

  /* Orders */
  const updateOrder = useCallback((id, data) => {
    setOrders((current) => current.map((item) => (item.id === id ? { ...item, ...data } : item)));
  }, []);

  /* Transactions */
  const addTransaction = useCallback((data) => {
    const record = { id: uid('TXN'), date: new Date().toISOString(), status: 'completed', ...data };
    setTransactions((current) => [record, ...current]);
    return record;
  }, []);
  const deleteTransaction = useCallback((id) => {
    setTransactions((current) => current.filter((item) => item.id !== id));
  }, []);

  /* Projects */
  const addProject = useCallback((data) => {
    const record = {
      id: uid('prj'),
      startDate: new Date().toISOString(),
      progress: 0,
      members: [],
      status: 'planning',
      priority: 'medium',
      ...data,
    };
    setProjects((current) => [record, ...current]);
    return record;
  }, []);
  const updateProject = useCallback((id, data) => {
    setProjects((current) => current.map((item) => (item.id === id ? { ...item, ...data } : item)));
  }, []);
  const deleteProject = useCallback((id) => {
    setProjects((current) => current.filter((item) => item.id !== id));
  }, []);

  /* Tasks */
  const addTask = useCallback((data) => {
    const record = {
      id: uid('tsk'),
      status: 'todo',
      priority: 'medium',
      dueDate: new Date().toISOString(),
      ...data,
    };
    setTasks((current) => [record, ...current]);
    return record;
  }, []);
  const updateTask = useCallback((id, data) => {
    setTasks((current) => current.map((item) => (item.id === id ? { ...item, ...data } : item)));
  }, []);
  const deleteTask = useCallback((id) => {
    setTasks((current) => current.filter((item) => item.id !== id));
  }, []);
  const setTaskStatus = useCallback((id, status) => {
    setTasks((current) => current.map((item) => (item.id === id ? { ...item, status } : item)));
  }, []);

  /* Team */
  const addMember = useCallback((data) => {
    const record = {
      id: uid('tm'),
      joined: new Date().toISOString(),
      status: 'active',
      tone: Math.floor(Math.random() * 6),
      ...data,
    };
    setTeam((current) => [record, ...current]);
    return record;
  }, []);
  const updateMember = useCallback((id, data) => {
    setTeam((current) => current.map((item) => (item.id === id ? { ...item, ...data } : item)));
  }, []);
  const deleteMember = useCallback((id) => {
    setTeam((current) => current.filter((item) => item.id !== id));
  }, []);

  /* Notifications + profile */
  const markAllRead = useCallback(() => {
    setNotifications((current) => current.map((item) => ({ ...item, read: true })));
  }, []);
  const markRead = useCallback((id) => {
    setNotifications((current) => current.map((item) => (item.id === id ? { ...item, read: true } : item)));
  }, []);
  const unreadCount = notifications.filter((item) => !item.read).length;

  const updateProfile = useCallback((data) => {
    setProfile((current) => ({ ...current, ...data }));
  }, []);

  const setNotificationPref = useCallback((key, value) => {
    setNotificationPrefs((current) => ({ ...current, [key]: value }));
  }, []);

  const value = useMemo(
    () => ({
      customers,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      products,
      addProduct,
      updateProduct,
      deleteProduct,
      orders,
      updateOrder,
      transactions,
      addTransaction,
      deleteTransaction,
      projects,
      addProject,
      updateProject,
      deleteProject,
      tasks,
      addTask,
      updateTask,
      deleteTask,
      setTaskStatus,
      team,
      addMember,
      updateMember,
      deleteMember,
      notifications,
      unreadCount,
      markAllRead,
      markRead,
      activities,
      profile,
      updateProfile,
      notificationPrefs,
      setNotificationPref,
      isLoading,
    }),
    [
      customers,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      products,
      addProduct,
      updateProduct,
      deleteProduct,
      orders,
      updateOrder,
      transactions,
      addTransaction,
      deleteTransaction,
      projects,
      addProject,
      updateProject,
      deleteProject,
      tasks,
      addTask,
      updateTask,
      deleteTask,
      setTaskStatus,
      team,
      addMember,
      updateMember,
      deleteMember,
      notifications,
      unreadCount,
      markAllRead,
      markRead,
      activities,
      profile,
      updateProfile,
      notificationPrefs,
      setNotificationPref,
      isLoading,
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used inside DataProvider');
  return context;
}
