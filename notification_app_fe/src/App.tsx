import React, { useState, useEffect } from 'react';
import {
  Container, Typography, Box, Tabs, Tab,
  CircularProgress, Alert, Select, MenuItem,
  FormControl, InputLabel, Paper
} from '@mui/material';
import { Log } from 'logging_middleware';
import NotificationList from './components/NotificationList';

export interface NotificationType {
  ID: string;
  Type: string;
  Message: string;
  Timestamp: string;
}

const API_BASE = 'http://localhost:3001/api/notifications';

function App() {
  const [activeTab, setActiveTab] = useState(0);
  const [notifications, setNotifications] = useState<NotificationType[]>([]);
  const [priorityNotifications, setPriorityNotifications] = useState<NotificationType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [limit, setLimit] = useState(10);
  const [typeFilter, setTypeFilter] = useState('All');
  const [viewedIds, setViewedIds] = useState<Set<string>>(new Set());

  // Restore viewed notifications from previous session
  useEffect(() => {
    const saved = localStorage.getItem('viewed_notifications');
    if (saved) {
      try {
        setViewedIds(new Set(JSON.parse(saved)));
      } catch {
        localStorage.removeItem('viewed_notifications');
      }
    }
  }, []);

  const markAsViewed = (id: string) => {
    setViewedIds(prev => {
      const updated = new Set(prev);
      updated.add(id);
      localStorage.setItem('viewed_notifications', JSON.stringify([...updated]));
      return updated;
    });
    Log('frontend', 'info', 'state', `Notification ${id} viewed`);
  };

  const fetchAll = async () => {
    setLoading(true);
    setError(null);
    Log('frontend', 'info', 'api', `Fetch notifications l=${limit}`);
    try {
      let url = `${API_BASE}?page=1&limit=${limit}`;
      if (typeFilter !== 'All') url += `&notification_type=${typeFilter}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Could not load notifications');
      const data = await res.json();
      setNotifications(data.notifications || []);
      Log('frontend', 'info', 'api', `Fetched ${data.notifications?.length ?? 0} notifications`);
    } catch (err: any) {
      setError(err.message);
      Log('frontend', 'error', 'api', 'Fetch notifications failed');
    } finally {
      setLoading(false);
    }
  };

  const fetchPriority = async () => {
    setLoading(true);
    setError(null);
    Log('frontend', 'info', 'api', 'Fetching priority notifications');
    try {
      const res = await fetch(`${API_BASE}/priority`);
      if (!res.ok) throw new Error('Could not load priority notifications');
      const data = await res.json();
      setPriorityNotifications(data.notifications || []);
      Log('frontend', 'info', 'api', 'Fetched priority notifications');
    } catch (err: any) {
      setError(err.message);
      Log('frontend', 'error', 'api', 'Priority fetch failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 0) fetchAll();
    else fetchPriority();
  }, [activeTab, limit, typeFilter]);

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 6 }}>
      <Paper elevation={2} sx={{ p: 3, borderRadius: 3 }}>
        <Typography variant="h4" component="h1" fontWeight={700} color="primary" gutterBottom>
          Campus Notifications
        </Typography>

        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs
            value={activeTab}
            onChange={(_, val) => {
              setActiveTab(val);
              Log('frontend', 'info', 'state', `Tab switched to ${val}`);
            }}
          >
            <Tab label="All Notifications" />
            <Tab label="Priority Inbox" />
          </Tabs>
        </Box>

        {activeTab === 0 && (
          <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Type</InputLabel>
              <Select
                value={typeFilter}
                label="Type"
                onChange={e => {
                  setTypeFilter(e.target.value);
                  Log('frontend', 'info', 'state', `Filter: ${e.target.value}`);
                }}
              >
                <MenuItem value="All">All</MenuItem>
                <MenuItem value="Placement">Placement</MenuItem>
                <MenuItem value="Result">Result</MenuItem>
                <MenuItem value="Event">Event</MenuItem>
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 100 }}>
              <InputLabel>Limit</InputLabel>
              <Select
                value={limit}
                label="Limit"
                onChange={e => {
                  setLimit(Number(e.target.value));
                  Log('frontend', 'info', 'state', `Limit: ${e.target.value}`);
                }}
              >
                <MenuItem value={5}>5</MenuItem>
                <MenuItem value={10}>10</MenuItem>
                <MenuItem value={20}>20</MenuItem>
                <MenuItem value={50}>50</MenuItem>
              </Select>
            </FormControl>
          </Box>
        )}

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress />
          </Box>
        ) : (
          <NotificationList
            notifications={activeTab === 0 ? notifications : priorityNotifications}
            viewedIds={viewedIds}
            onView={markAsViewed}
          />
        )}
      </Paper>
    </Container>
  );
}

export default App;
