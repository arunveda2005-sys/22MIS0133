import React, { useState, useEffect } from 'react';
import { Container, Typography, Box, Tabs, Tab, CircularProgress, Alert, Select, MenuItem, FormControl, InputLabel, Chip, Paper } from '@mui/material';
import { Log } from 'logging_middleware';
import NotificationList from './components/NotificationList';

export interface NotificationType {
  ID: string;
  Type: string;
  Message: string;
  Timestamp: string;
}

const BACKEND_URL = 'http://localhost:3001/api/notifications';

function App() {
  const [tab, setTab] = useState(0);
  const [notifications, setNotifications] = useState<NotificationType[]>([]);
  const [priorityNotifications, setPriorityNotifications] = useState<NotificationType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [limit, setLimit] = useState<number>(10);
  const [page, setPage] = useState<number>(1);
  const [typeFilter, setTypeFilter] = useState<string>('All');
  
  const [viewedIds, setViewedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const saved = localStorage.getItem('viewed_notifications');
    if (saved) {
      try {
        setViewedIds(new Set(JSON.parse(saved)));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const markAsViewed = (id: string) => {
    setViewedIds(prev => {
      const newSet = new Set(prev);
      newSet.add(id);
      localStorage.setItem('viewed_notifications', JSON.stringify(Array.from(newSet)));
      return newSet;
    });
    Log('frontend', 'info', 'state', `Notification ${id} marked as viewed`);
  };

  const fetchAllNotifications = async () => {
    setLoading(true);
    setError(null);
    Log('frontend', 'info', 'api', `Fetching all notifications. page=${page}, limit=${limit}, type=${typeFilter}`);
    try {
      let url = `${BACKEND_URL}?page=${page}&limit=${limit}`;
      if (typeFilter !== 'All') {
        url += `&notification_type=${typeFilter}`;
      }
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch notifications');
      const data = await res.json();
      setNotifications(data.notifications || []);
      Log('frontend', 'info', 'api', `Successfully fetched ${data.notifications?.length || 0} notifications`);
    } catch (err: any) {
      setError(err.message);
      Log('frontend', 'error', 'api', `Error fetching all notifications: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchPriorityNotifications = async () => {
    setLoading(true);
    setError(null);
    Log('frontend', 'info', 'api', `Fetching priority notifications.`);
    try {
      const res = await fetch(`${BACKEND_URL}/priority`);
      if (!res.ok) throw new Error('Failed to fetch priority notifications');
      const data = await res.json();
      setPriorityNotifications(data.notifications || []);
      Log('frontend', 'info', 'api', `Successfully fetched priority notifications`);
    } catch (err: any) {
      setError(err.message);
      Log('frontend', 'error', 'api', `Error fetching priority notifications: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tab === 0) {
      fetchAllNotifications();
    } else {
      fetchPriorityNotifications();
    }
  }, [tab, limit, page, typeFilter]);

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Paper elevation={3} sx={{ p: 2 }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
          Campus Notifications
        </Typography>

        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={tab} onChange={(_, newValue) => {
            setTab(newValue);
            Log('frontend', 'info', 'state', `Switched to tab ${newValue}`);
          }}>
            <Tab label="All Notifications" />
            <Tab label="Priority Inbox" />
          </Tabs>
        </Box>

        {tab === 0 && (
          <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
            <FormControl size="small">
              <InputLabel>Type</InputLabel>
              <Select
                value={typeFilter}
                label="Type"
                onChange={(e) => {
                    setTypeFilter(e.target.value);
                    setPage(1);
                    Log('frontend', 'info', 'state', `Filter changed to ${e.target.value}`);
                }}
              >
                <MenuItem value="All">All</MenuItem>
                <MenuItem value="Event">Event</MenuItem>
                <MenuItem value="Result">Result</MenuItem>
                <MenuItem value="Placement">Placement</MenuItem>
              </Select>
            </FormControl>

            <FormControl size="small">
              <InputLabel>Limit</InputLabel>
              <Select
                value={limit}
                label="Limit"
                onChange={(e) => {
                    setLimit(Number(e.target.value));
                    setPage(1);
                    Log('frontend', 'info', 'state', `Limit changed to ${e.target.value}`);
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
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <NotificationList 
            notifications={tab === 0 ? notifications : priorityNotifications}
            viewedIds={viewedIds}
            onView={markAsViewed}
          />
        )}
      </Paper>
    </Container>
  );
}

export default App;
