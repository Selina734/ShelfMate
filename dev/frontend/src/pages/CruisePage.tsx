import React from 'react';
import { Container, Typography, Box, Divider } from '@mui/material';
import CruiseControl from '../components/Cruise/CruiseControl';

const CruisePage: React.FC = () => {
  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom align="center">
          仓储机器人巡航系统
        </Typography>
        <Typography variant="subtitle1" color="text.secondary" align="center" paragraph>
          通过此界面控制机器人的航点管理、路径导航和抓取操作
        </Typography>
        <CruiseControl />
      </Box>
    </Container>
  );
};

export default CruisePage; 