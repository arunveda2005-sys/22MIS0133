import React from 'react';
import {
  ListItem, ListItemText, ListItemAvatar,
  Avatar, Typography, Chip, Box, Badge
} from '@mui/material';
import Work from '@mui/icons-material/Work';
import Assessment from '@mui/icons-material/Assessment';
import Event from '@mui/icons-material/Event';
import type { NotificationType } from '../App';

interface Props {
  notification: NotificationType;
  isViewed: boolean;
  onView: () => void;
}

function getIcon(type: string) {
  if (type === 'Placement') return <Work />;
  if (type === 'Result') return <Assessment />;
  return <Event />;
}

function getColor(type: string): 'success' | 'primary' | 'info' {
  if (type === 'Placement') return 'success';
  if (type === 'Result') return 'primary';
  return 'info';
}

const NotificationItem: React.FC<Props> = ({ notification, isViewed, onView }) => {
  const color = getColor(notification.Type);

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
          <Avatar sx={{ bgcolor: `${color}.light`, color: `${color}.dark` }}>
            {getIcon(notification.Type)}
          </Avatar>
        </Badge>
      </ListItemAvatar>

      <ListItemText
        primary={
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
            <Typography
              variant="subtitle1"
              component="span"
              fontWeight={isViewed ? 'normal' : 'bold'}
            >
              {notification.Message}
            </Typography>
            <Chip
              label={notification.Type}
              size="small"
              color={color}
              variant={isViewed ? 'outlined' : 'filled'}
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
