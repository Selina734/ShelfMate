import React from 'react';
import { Box, CircularProgress, Typography, LinearProgress, useTheme } from '@mui/material';
import { motion } from 'framer-motion';

interface ProgressIndicatorProps {
  progress: number;
  showCircular?: boolean;
}

const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({ 
  progress, 
  showCircular = true 
}) => {
  const theme = useTheme();
  
  return (
    <Box sx={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center',
      my: 2
    }}>
      {showCircular && (
        <Box sx={{ position: 'relative', mb: 2 }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <CircularProgress 
              variant="determinate" 
              value={progress} 
              size={120}
              thickness={4}
              sx={{ 
                color: theme.palette.primary.main,
                filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.1))'
              }}
            />
            <CircularProgress 
              variant="determinate" 
              value={100} 
              size={120}
              thickness={4}
              sx={{ 
                color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                position: 'absolute',
                top: 0,
              }}
            />
          </motion.div>
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              bottom: 0,
              right: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Typography
              variant="h4"
              component="div"
              sx={{ fontWeight: 'bold' }}
            >
              {`${Math.round(progress)}%`}
            </Typography>
          </Box>
        </Box>
      )}
      
      <Box sx={{ width: '100%', mt: 1 }}>
        <LinearProgress 
          variant="determinate" 
          value={progress} 
          sx={{ 
            height: 10, 
            borderRadius: 5,
            backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
          }}
        />
      </Box>
      
      <Box sx={{ mt: 1, width: '100%', display: 'flex', justifyContent: 'space-between' }}>
        <Typography variant="body2" color="text.secondary">
          0%
        </Typography>
        <Typography variant="body2" color="text.secondary">
          100%
        </Typography>
      </Box>
    </Box>
  );
};

export default ProgressIndicator; 