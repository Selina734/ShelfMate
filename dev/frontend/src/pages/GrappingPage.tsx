import React from 'react';
import { Container, Typography, Box } from '@mui/material';
import GrappingControl from '../components/Grapping/GrappingControl';

const GrappingPage: React.FC = () => {
  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom align="center">
          仓储机器人抓取系统
        </Typography>
        <Typography variant="subtitle1" color="text.secondary" align="center" paragraph>
          通过此界面控制机器人的抓取操作和任务执行
        </Typography>
        <GrappingControl />
      </Box>
    </Container>
  );
};

export default GrappingPage; 