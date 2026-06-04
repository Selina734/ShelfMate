import React from 'react';
import { Box, Container, Typography, Button, useTheme } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const PlaceholderPage: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  
  // 根据路径获取页面标题
  const getPageTitle = () => {
    const path = location.pathname.replace('/', '');
    switch (path) {
      case 'maps':
        return '地图界面';
      case 'services':
        return '服务界面';
      case 'markers':
        return '标注页面';
      default:
        return '未实现页面';
    }
  };
  
  return (
    <Container maxWidth="md">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box 
          sx={{ 
            textAlign: 'center', 
            py: 8, 
            px: 3,
            mt: 4,
            backgroundColor: theme.palette.background.paper,
            borderRadius: 4,
            boxShadow: theme.shadows[1],
          }}
        >
          <Typography 
            variant="h3" 
            component="h1" 
            gutterBottom
            sx={{ 
              fontWeight: 600,
              mb: 3
            }}
          >
            {getPageTitle()}
          </Typography>
          
          <Typography variant="h6" color="text.secondary" paragraph>
            此页面正在开发中，敬请期待！
          </Typography>
          
          <Box 
            component="img"
            src="/images/under_construction.png"
            alt="页面开发中"
            sx={{
              maxWidth: '80%',
              height: 'auto',
              my: 4,
              opacity: 0.7,
              display: 'block',
              mx: 'auto'
            }}
          />
          
          <Button
            variant="contained"
            color="primary"
            size="large"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/')}
            sx={{ mt: 3 }}
          >
            返回首页
          </Button>
        </Box>
      </motion.div>
    </Container>
  );
};

export default PlaceholderPage; 