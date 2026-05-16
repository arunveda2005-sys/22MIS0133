import React from 'react';
import { List, Box, Typography } from '@mui/material';
import NotificationItem from './NotificationItem';
import type { NotificationType } from '../App';

interface Props {
  notifications: NotificationType[];
  viewedIds: Set<string>;
  onView: (id: string) => void;
}

const NotificationList: React.FC<Props> = ({ notifications, viewedIds, onView }) => {
  if (!notifications.length) {
    return (
      <Box sx={{ py: 6, textAlign: 'center' }}>
        <Typography color="text.secondary">No notifications found.</Typography>
      </Box>
    );
  }

  return (
    <List disablePadding>
      {notifications.map(n => (
        <NotificationItem
          key={n.ID}
          notification={n}
          isViewed={viewedIds.has(n.ID)}
          onView={() => onView(n.ID)}
        />
      ))}
    </List>
  );
};

export default NotificationList;
