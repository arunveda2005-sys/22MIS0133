import React from 'react';
import { List, Typography, Box } from '@mui/material';
import NotificationItem from './NotificationItem';
import type { NotificationType } from '../App';

interface Props {
  notifications: NotificationType[];
  viewedIds: Set<string>;
  onView: (id: string) => void;
}

const NotificationList: React.FC<Props> = ({ notifications, viewedIds, onView }) => {
  if (!notifications || notifications.length === 0) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography color="text.secondary">No notifications found.</Typography>
      </Box>
    );
  }

  return (
    <List sx={{ width: '100%', bgcolor: 'background.paper' }}>
      {notifications.map((notif) => (
        <NotificationItem 
          key={notif.ID} 
          notification={notif} 
          isViewed={viewedIds.has(notif.ID)}
          onView={() => onView(notif.ID)}
        />
      ))}
    </List>
  );
};

export default NotificationList;
