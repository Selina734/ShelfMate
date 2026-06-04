import React from 'react';
import { Container, Typography, Box } from '@mui/material';
import NavigateControl from '../components/Navigate/NavigateControl';

const NavigatePage: React.FC = () => {
  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom align="center">
          仓储机器人导航系统
        </Typography>
        <Typography variant="subtitle1" color="text.secondary" align="center" paragraph>
          通过此界面控制机器人的航点管理和路径导航
        </Typography>
        <NavigateControl />
      </Box>
    </Container>
  );
};

export default NavigatePage; 