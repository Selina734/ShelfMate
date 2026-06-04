import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  Stack,
  Grid,
} from '@mui/material';
import {
  PlayArrow as StartIcon,
  Stop as StopIcon,
  Save as SaveIcon,
  CloudUpload as LoadIcon,
  CloudOff as UnloadIcon,
} from '@mui/icons-material';
import {
  startSimulation,
  startMapping,
  saveMapping,
  stopSimulation,
  stopAndSaveMapping,
  loadMapping,
  unloadMapping,
} from '../../store/robotSlice';
import { RootState, AppDispatch } from '../../store';
import { statusCodeMessages } from '../../utils/api';

const MappingControl: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    isSimulationRunning,
    isMappingRunning,
    status,
    error,
    lastAction,
  } = useSelector((state: RootState) => state.robot);

  const [statusMessage, setStatusMessage] = useState<string>('');

  // 处理状态码和消息
  useEffect(() => {
    if (error) {
      // 优先使用错误对象中的状态码和消息
      if (error.statusCode && error.message) {
        setStatusMessage(`错误 ${error.statusCode}: ${error.message}`);
      } else {
        // 回退到原始错误处理逻辑
        const errorMsg = error.toString();
        let statusCode = 500; // 默认为服务器错误
        
        if (errorMsg.includes('400')) statusCode = 400;
        else if (errorMsg.includes('404')) statusCode = 404;
        else if (errorMsg.includes('410')) statusCode = 410;
        else if (errorMsg.includes('402')) statusCode = 402;
        else if (errorMsg.includes('403')) statusCode = 403;
        
        const message = statusCodeMessages[statusCode] || '未知错误';
        setStatusMessage(`错误 ${statusCode}: ${message}`);
      }
    } else {
      setStatusMessage('');
    }
  }, [error]);

  const handleStartSimulation = async () => {
    try {
      await dispatch(startSimulation()).unwrap();
    } catch (err) {
      console.error('启动仿真失败:', err);
    }
  };

  const handleStartMapping = async () => {
    try {
      await dispatch(startMapping()).unwrap();
    } catch (err) {
      console.error('启动建图失败:', err);
    }
  };

  const handleSaveMapping = async () => {
    try {
      await dispatch(saveMapping()).unwrap();
    } catch (err) {
      console.error('保存地图失败:', err);
    }
  };

  const handleStopSimulation = async () => {
    try {
      await dispatch(stopSimulation()).unwrap();
    } catch (err) {
      console.error('停止仿真失败:', err);
    }
  };

  const handleStopAndSaveMapping = async () => {
    try {
      await dispatch(stopAndSaveMapping()).unwrap();
    } catch (err) {
      console.error('停止建图并保存失败:', err);
    }
  };
  
  const handleLoadMapping = async () => {
    try {
      await dispatch(loadMapping('')).unwrap();
    } catch (err) {
      console.error('加载地图失败:', err);
    }
  };
  
  const handleUnloadMapping = async () => {
    try {
      await dispatch(unloadMapping()).unwrap();
    } catch (err) {
      console.error('卸载地图失败:', err);
    }
  };

  return (
    <Card sx={{ maxWidth: 800, mx: 'auto', mt: 4 }}>
      <CardContent>
        <Typography variant="h5" component="h2" gutterBottom>
          建图控制面板
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {statusMessage}
          </Alert>
        )}

        <Stack spacing={3}>
          <Box>
            <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>
              1. 机器人环境控制
            </Typography>
            <Grid container spacing={2}>
              <Grid sx={{ gridColumn: { xs: 'span 6' } }}>
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<StartIcon />}
                  onClick={handleStartSimulation}
                  disabled={isSimulationRunning || status === 'loading'}
                  fullWidth
                >
                  启动机器人环境
                </Button>
              </Grid>
              <Grid sx={{ gridColumn: { xs: 'span 6' } }}>
                <Button
                  variant="contained"
                  color="error"
                  startIcon={<StopIcon />}
                  onClick={handleStopSimulation}
                  disabled={!isSimulationRunning || status === 'loading'}
                  fullWidth
                >
                  停止机器人环境
                </Button>
              </Grid>
            </Grid>
          </Box>

          <Box>
            <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>
              2. 建图操作
            </Typography>
            <Grid container spacing={2}>
              <Grid sx={{ gridColumn: { xs: 'span 6' } }}>
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<StartIcon />}
                  onClick={handleStartMapping}
                  disabled={!isSimulationRunning || isMappingRunning || status === 'loading'}
                  fullWidth
                >
                  开始建图
                </Button>
              </Grid>
              <Grid sx={{ gridColumn: { xs: 'span 6' } }}>
                <Button
                  variant="contained"
                  color="error"
                  startIcon={<StopIcon />}
                  onClick={handleStopAndSaveMapping}
                  disabled={!isMappingRunning || status === 'loading'}
                  fullWidth
                >
                  停止并保存建图
                </Button>
              </Grid>
            </Grid>
          </Box>
          
          <Box>
            <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>
              3. 地图管理
            </Typography>
            <Grid container spacing={2}>
              <Grid sx={{ gridColumn: { xs: 'span 4' } }}>
                <Button
                  variant="contained"
                  color="success"
                  startIcon={<SaveIcon />}
                  onClick={handleSaveMapping}
                  disabled={!isMappingRunning || status === 'loading'}
                  fullWidth
                >
                  保存地图
                </Button>
              </Grid>
              <Grid sx={{ gridColumn: { xs: 'span 4' } }}>
                <Button
                  variant="contained"
                  color="info"
                  startIcon={<LoadIcon />}
                  onClick={handleLoadMapping}
                  disabled={status === 'loading'}
                  fullWidth
                >
                  加载地图
                </Button>
              </Grid>
              <Grid sx={{ gridColumn: { xs: 'span 4' } }}>
                <Button
                  variant="outlined"
                  startIcon={<UnloadIcon />}
                  onClick={handleUnloadMapping}
                  disabled={status === 'loading'}
                  fullWidth
                >
                  卸载地图
                </Button>
              </Grid>
            </Grid>
          </Box>
        </Stack>

        {status === 'loading' && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3, p: 2, bgcolor: 'rgba(0, 0, 0, 0.05)', borderRadius: 2 }}>
            <CircularProgress size={24} />
            <Typography variant="body1" sx={{ ml: 2, fontWeight: 'medium' }}>
              {lastAction}中...
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default MappingControl; 