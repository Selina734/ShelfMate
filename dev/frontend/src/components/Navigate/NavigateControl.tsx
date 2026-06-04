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
  TextField,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Divider,
  Paper,
  ListItemButton,
} from '@mui/material';
import {
  AddLocationAlt as AddIcon,
  Save as SaveIcon,
  Navigation as GoToIcon,
  Stop as StopIcon,
} from '@mui/icons-material';
import {
  addWaypoint,
  saveWaypoints,
  getWaypoints,
  gotoWaypoint,
  stopRobot,
} from '../../store/robotSlice';
import { RootState, AppDispatch } from '../../store';
import { Waypoint, statusCodeMessages } from '../../utils/api';

const NavigateControl: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    waypoints,
    status,
    error,
    lastAction,
  } = useSelector((state: RootState) => state.robot);

  const [waypointName, setWaypointName] = useState('');
  const [selectedWaypoint, setSelectedWaypoint] = useState<string | null>(null);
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

  // 加载航点
  useEffect(() => {
    handleGetWaypoints();
  }, []);

  const handleAddWaypoint = async () => {
    try {
      await dispatch(addWaypoint(waypointName)).unwrap();
      setWaypointName('');
      // 添加成功后刷新航点列表
      handleGetWaypoints();
    } catch (err) {
      console.error('添加航点失败:', err);
    }
  };

  const handleSaveWaypoints = async () => {
    try {
      await dispatch(saveWaypoints()).unwrap();
    } catch (err) {
      console.error('保存航点失败:', err);
    }
  };

  const handleGetWaypoints = async () => {
    try {
      await dispatch(getWaypoints()).unwrap();
    } catch (err) {
      console.error('获取航点失败:', err);
    }
  };

  const handleGotoWaypoint = async (name: string) => {
    try {
      await dispatch(gotoWaypoint(name)).unwrap();
    } catch (err) {
      console.error('导航到航点失败:', err);
    }
  };

  const handleStopRobot = async () => {
    try {
      await dispatch(stopRobot()).unwrap();
    } catch (err) {
      console.error('停止机器人失败:', err);
    }
  };

  return (
    <Stack spacing={3}>
      <Card>
        <CardContent>
          <Typography variant="h5" component="h2" gutterBottom>
            航点管理
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {statusMessage}
            </Alert>
          )}

          <Stack spacing={2}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <TextField
                label="航点名称"
                variant="outlined"
                size="small"
                value={waypointName}
                onChange={(e) => setWaypointName(e.target.value)}
                placeholder="输入航点名称或留空自动命名"
                sx={{ flexGrow: 1 }}
              />
              <Button
                variant="contained"
                color="primary"
                startIcon={<AddIcon />}
                onClick={handleAddWaypoint}
                disabled={status === 'loading'}
              >
                添加当前位置为航点
              </Button>
            </Box>

            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="contained"
                color="success"
                startIcon={<SaveIcon />}
                onClick={handleSaveWaypoints}
                disabled={status === 'loading' || (waypoints?.length === 0)}
              >
                保存全部航点
              </Button>
            </Box>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h5" component="h2" gutterBottom>
            航点导航
          </Typography>

          <Paper variant="outlined" sx={{ maxHeight: 300, overflow: 'auto', mb: 2 }}>
            <List>
              {waypoints?.length > 0 ? (
                waypoints.map((waypoint: Waypoint, index: number) => (
                  <React.Fragment key={waypoint.name}>
                    <ListItemButton
                      selected={selectedWaypoint === waypoint.name}
                      onClick={() => setSelectedWaypoint(waypoint.name)}
                    >
                      <ListItemText
                        primary={waypoint.name}
                        secondary={`位置: x=${waypoint.position.x.toFixed(2)}, y=${waypoint.position.y.toFixed(2)}`}
                      />
                      <ListItemSecondaryAction>
                        <IconButton
                          edge="end"
                          color="primary"
                          onClick={() => handleGotoWaypoint(waypoint.name)}
                          disabled={status === 'loading'}
                        >
                          <GoToIcon />
                        </IconButton>
                      </ListItemSecondaryAction>
                    </ListItemButton>
                    {index < waypoints.length - 1 && <Divider />}
                  </React.Fragment>
                ))
              ) : (
                <ListItem>
                  <ListItemText primary="暂无航点" secondary="请添加航点" />
                </ListItem>
              )}
            </List>
          </Paper>

          <Button
            variant="contained"
            color="error"
            startIcon={<StopIcon />}
            onClick={handleStopRobot}
            disabled={status === 'loading'}
            fullWidth
          >
            停止机器人
          </Button>
        </CardContent>
      </Card>

      {status === 'loading' && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
          <CircularProgress />
          <Typography variant="body2" sx={{ ml: 2 }}>
            {lastAction}中...
          </Typography>
        </Box>
      )}
    </Stack>
  );
};

export default NavigateControl; 