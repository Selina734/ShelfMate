import React from 'react';
import { Box, Container, Grid, Typography, Paper, useTheme } from '@mui/material';
import { Link } from 'react-router-dom';
import MapIcon from '@mui/icons-material/Map';
import RouteIcon from '@mui/icons-material/Route';

const HomePage: React.FC = () => {
  const theme = useTheme();

  // 导航项配置
  const navItems = [
    {
      title: '建图界面',
      icon: <MapIcon fontSize="large" />,
      description: '启动仿真环境、执行建图任务、保存和加载地图',
      to: '/mapping',
      color: theme.palette.primary.main,
    },
    {
      title: '巡航界面',
      icon: <RouteIcon fontSize="large" />,
      description: '航点管理、路径导航、抓取控制和语音指令',
      to: '/cruise',
      color: theme.palette.secondary.main,
    },
  ];

  return (
    <Container maxWidth="lg">
      <Box sx={{ 
        backgroundImage: `radial-gradient(rgba(0,0,0,0.02) 1px, transparent 1px)`,
        backgroundSize: '20px 20px',
        borderRadius: 3,
        p: { xs: 2, md: 5 },
        mb: 6
      }}>
        <Typography 
          variant="h3" 
          component="h1" 
          align="center"
          gutterBottom
          sx={{ 
            fontWeight: 700,
            background: `linear-gradient(120deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            mb: 1
          }}
        >
          仓储机器人管理系统
        </Typography>
        <Typography 
          variant="h6" 
          component="h2" 
          align="center" 
          color="text.secondary"
          gutterBottom
          sx={{ mb: 4 }}
        >
          高效、智能的仓储自动化管理平台
        </Typography>

        <Grid container spacing={4} justifyContent="center">
          {navItems.map((item, index) => (
            <Grid sx={{ gridColumn: { xs: 'span 12', sm: 'span 6' } }} key={index}>
              <Paper
                component={Link}
                to={item.to}
                sx={{
                  p: 4,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  borderRadius: 2,
                  textDecoration: 'none',
                  color: 'inherit',
                  transition: 'transform 0.3s, box-shadow 0.3s',
                  '&:hover': {
                    transform: 'translateY(-5px)',
                    boxShadow: 3,
                  },
                }}
              >
                <Box
                  sx={{
                    width: 80,
                    height: 80,
                    borderRadius: '50%',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    bgcolor: `${item.color}15`,
                    color: item.color,
                    mb: 3,
                  }}
                >
                  {item.icon}
                </Box>
                <Typography variant="h5" gutterBottom>
                  {item.title}
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  {item.description}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Box>
      
      <Box component={Paper} sx={{ p: 4, borderRadius: 2, mt: 3 }}>
        <Typography variant="h6" component="h3" gutterBottom align="center">
          系统功能
        </Typography>
        <Grid container spacing={3} sx={{ mt: 2 }}>
          <Grid sx={{ gridColumn: { xs: 'span 12', md: 'span 4' } }}>
            <Box sx={{ textAlign: 'left' }}>
              <Typography variant="subtitle1" gutterBottom fontWeight="bold">
                建图与仿真
              </Typography>
              <Typography variant="body2">
                支持启动仿真环境、开始建图、保存地图、加载地图等功能，实现完整的地图构建流程。
              </Typography>
            </Box>
          </Grid>
          <Grid sx={{ gridColumn: { xs: 'span 12', md: 'span 4' } }}>
            <Box sx={{ textAlign: 'left' }}>
              <Typography variant="subtitle1" gutterBottom fontWeight="bold">
                航点导航
              </Typography>
              <Typography variant="body2">
                支持添加航点、保存航点、导入航点和导航到指定航点，确保机器人可以准确到达目标位置。
              </Typography>
            </Box>
          </Grid>
          <Grid sx={{ gridColumn: { xs: 'span 12', md: 'span 4' } }}>
            <Box sx={{ textAlign: 'left' }}>
              <Typography variant="subtitle1" gutterBottom fontWeight="bold">
                物品抓取
              </Typography>
              <Typography variant="body2">
                提供抓取系统初始化和执行抓取任务功能，支持目标位置坐标设置，实现精确抓取。
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
};

export default HomePage; 