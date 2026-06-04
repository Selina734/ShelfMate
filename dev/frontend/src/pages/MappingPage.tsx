import React from 'react';
import { Container, Typography, Box } from '@mui/material';
import MappingControl from '../components/Mapping/MappingControl';

const MappingPage: React.FC = () => {
  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom align="center">
          仓储机器人建图系统
        </Typography>
        <Typography variant="subtitle1" color="text.secondary" align="center" paragraph>
          通过此界面控制机器人的仿真环境和建图过程
        </Typography>
        <MappingControl />
      </Box>
    </Container>
  );
};

export default MappingPage; 