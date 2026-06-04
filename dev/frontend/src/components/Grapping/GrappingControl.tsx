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
} from '@mui/material';
import {
  PlayArrow as StartIcon,
  SettingsBackupRestore as InitIcon,
} from '@mui/icons-material';
import {
  initGrapping,
  startGrapping,
} from '../../store/robotSlice';
import { RootState, AppDispatch } from '../../store';
import { statusCodeMessages } from '../../utils/api';

const GrappingControl: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    isGrappingInitialized,
    isGrappingRunning,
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

  const handleInitGrapping = async () => {
    try {
      await dispatch(initGrapping()).unwrap();
    } catch (err) {
      console.error('初始化抓取失败:', err);
    }
  };

  const handleStartGrapping = async () => {
    try {
      await dispatch(startGrapping()).unwrap();
    } catch (err) {
      console.error('开始抓取失败:', err);
    }
  };

  return (
    <Card sx={{ maxWidth: 600, mx: 'auto', mt: 4 }}>
      <CardContent>
        <Typography variant="h5" component="h2" gutterBottom>
          抓取控制面板
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {statusMessage}
          </Alert>
        )}

        <Stack spacing={3}>
          <Box>
            <Typography variant="subtitle1" gutterBottom>
              系统初始化
            </Typography>
            <Button
              variant="contained"
              color="primary"
              startIcon={<InitIcon />}
              onClick={handleInitGrapping}
              disabled={isGrappingInitialized || status === 'loading'}
            >
              初始化抓取系统
            </Button>
          </Box>

          <Box>
            <Typography variant="subtitle1" gutterBottom>
              开始抓取
            </Typography>
            <Button
              variant="contained"
              color="success"
              startIcon={<StartIcon />}
              onClick={handleStartGrapping}
              disabled={!isGrappingInitialized || isGrappingRunning || status === 'loading'}
              fullWidth
            >
              开始抓取任务
            </Button>
          </Box>
        </Stack>

        {status === 'loading' && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
            <CircularProgress />
            <Typography variant="body2" sx={{ ml: 2 }}>
              {lastAction}中...
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default GrappingControl; 