import React from 'react';
import { 
  Box, 
  Typography, 
  List, 
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Divider,
  Paper,
  useTheme
} from '@mui/material';
import MapIcon from '@mui/icons-material/Map';
import { MapHistoryItem } from '../../types';
import { motion } from 'framer-motion';

interface MapHistoryListProps {
  items: MapHistoryItem[];
}

const MapHistoryList: React.FC<MapHistoryListProps> = ({ items }) => {
  const theme = useTheme();
  
  if (items.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 3 }}>
        <Typography variant="body1" color="text.secondary">
          暂无建图历史记录
        </Typography>
      </Box>
    );
  }
  
  return (
    <Paper 
      elevation={0}
      sx={{ 
        mt: 2, 
        maxHeight: 300, 
        overflow: 'auto',
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: 2,
        bgcolor: theme.palette.background.paper
      }}
    >
      <Typography variant="h6" sx={{ px: 2, py: 1.5, borderBottom: `1px solid ${theme.palette.divider}` }}>
        建图历史记录
      </Typography>
      <List disablePadding>
        {items.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
          >
            <ListItem 
              alignItems="flex-start" 
              sx={{ 
                px: 2,
                py: 1.5,
                '&:hover': {
                  bgcolor: theme.palette.action.hover
                }
              }}
            >
              <ListItemAvatar>
                {item.previewUrl ? (
                  <Avatar 
                    variant="rounded" 
                    src={item.previewUrl} 
                    alt={item.name}
                    sx={{ 
                      width: 60, 
                      height: 60,
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                    }}
                  />
                ) : (
                  <Avatar 
                    variant="rounded"
                    sx={{ 
                      bgcolor: theme.palette.primary.light,
                      width: 60, 
                      height: 60
                    }}
                  >
                    <MapIcon />
                  </Avatar>
                )}
              </ListItemAvatar>
              <ListItemText
                sx={{ ml: 1 }}
                primary={
                  <Typography 
                    variant="body1" 
                    component="span" 
                    sx={{ fontWeight: 500 }}
                  >
                    {item.name}
                  </Typography>
                }
                secondary={
                  <React.Fragment>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      component="span"
                    >
                      创建日期: {item.date}
                    </Typography>
                  </React.Fragment>
                }
              />
            </ListItem>
            {index < items.length - 1 && <Divider component="li" />}
          </motion.div>
        ))}
      </List>
    </Paper>
  );
};

export default MapHistoryList; 