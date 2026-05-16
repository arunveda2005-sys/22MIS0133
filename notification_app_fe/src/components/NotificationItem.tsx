import React from 'react';
import { ListItem, ListItemText, ListItemAvatar, Avatar, Typography, Chip, Box, Badge } from '@mui/material';
import { WorkOutline, Assessment, Event } from '@mui/icons-material';
import { Notification } from '../App';

interface Props {
  notification: Notification;
  isViewed: boolean;
  onView: () => void;
}

const getIcon = (type: string) => {
  switch (type) {
    case 'Placement': return <WorkOutline />;
    case 'Result': return <Assessment />;
    case 'Event': return <Event />;
    default: return <Event />;
  }
};

const getColor = (type: string): "primary" | "secondary" | "success" | "warning" | "error" | "info" => {
  switch (type) {
    case 'Placement': return 'success';
    case 'Result': return 'primary';
    case 'Event': return 'info';
    default: return 'primary';
  }
};

const NotificationItem: React.FC<Props> = ({ notification, isViewed, onView }) => {
  return (
    <ListItem 
      alignItems="flex-start" 
      onClick={!isViewed ? onView : undefined}
      sx={{ 
        mb: 1, 
        border: '1px solid', 
        borderColor: 'divider',
        borderRadius: 2,
        bgcolor: isViewed ? 'transparent' : 'action.hover',
        cursor: isViewed ? 'default' : 'pointer',
        transition: 'background-color 0.2s',
        '&:hover': {
            bgcolor: isViewed ? 'transparent' : 'action.selected'
        }
      }}
    >
      <ListItemAvatar>
        <Badge color="error" variant="dot" invisible={isViewed}>
            <Avatar sx={{ bgcolor: `${getColor(notification.Type)}.light`, color: `${getColor(notification.Type)}.dark` }}>
            {getIcon(notification.Type)}
            </Avatar>
        </Badge>
      </ListItemAvatar>
      
      <ListItemText
        primary={
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
            <Typography variant="subtitle1" component="span" fontWeight={isViewed ? 'normal' : 'bold'}>
              {notification.Message}
            </Typography>
            <Chip 
              label={notification.Type} 
              size="small" 
              color={getColor(notification.Type)} 
              variant={isViewed ? "outlined" : "filled"}
            />
          </Box>
        }
        secondary={
          <Typography variant="caption" color="text.secondary">
            {new Date(notification.Timestamp).toLocaleString()}
          </Typography>
        }
      />
    </ListItem>
  );
};

export default NotificationItem;
