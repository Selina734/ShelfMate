import React from 'react';
import { Card, CardContent, Typography, CardActionArea, Box, useTheme, alpha } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { NavCardProps } from '../../types';

const NavCard: React.FC<NavCardProps> = ({ title, icon, description, to, color }) => {
  const navigate = useNavigate();
  const theme = useTheme();
  
  return (
    <motion.div
      whileHover={{ 
        scale: 1.05, 
        y: -5,
        boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
      }}
      whileTap={{ scale: 0.98 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card 
        sx={{ 
          height: '100%',
          border: `1px solid ${alpha(color, 0.2)}`,
          bgcolor: alpha(color, 0.05),
          transition: '0.3s all',
          '&:hover': {
            bgcolor: alpha(color, 0.1),
            borderColor: alpha(color, 0.3),
          }
        }}
      >
        <CardActionArea
          sx={{ height: '100%', p: 1 }}
          onClick={() => navigate(to)}
        >
          <CardContent>
            <Box 
              sx={{ 
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                p: 2
              }}
            >
              <Box 
                sx={{ 
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  backgroundColor: alpha(color, 0.15),
                  color: color,
                  mb: 2
                }}
              >
                <Box sx={{ fontSize: 40 }}>
                  {icon}
                </Box>
              </Box>
              
              <Typography variant="h5" component="div" gutterBottom>
                {title}
              </Typography>
              
              <Typography variant="body2" color="text.secondary">
                {description}
              </Typography>
            </Box>
          </CardContent>
        </CardActionArea>
      </Card>
    </motion.div>
  );
};

export default NavCard; 