import React, { useState, useEffect, useRef } from 'react';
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
  Grid,
  Tab,
  Tabs,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Tooltip,
} from '@mui/material';
import {
  AddLocationAlt as AddIcon,
  Save as SaveIcon,
  Navigation as GoToIcon,
  Stop as StopIcon,
  SettingsBackupRestore as InitIcon,
  PlayArrow as StartIcon,
  Mic as VoiceIcon,
  Send as SendIcon,
  MicOff as MicOffIcon,
  Downloading as DownloadingIcon,
} from '@mui/icons-material';
import {
  addWaypoint,
  saveWaypoints,
  getWaypoints,
  gotoWaypoint,
  stopRobot,
  initGrapping,
  startGrapping,
  startMapping,
  loadMapping,
} from '../../store/robotSlice';
import { RootState, AppDispatch } from '../../store';
import { Waypoint, statusCodeMessages, RobotService } from '../../utils/api';
import { 
  speechRecognitionService, 
  ISpeechRecognitionService 
} from '../../utils/speechRecognition';

// Tab面板通用接口
interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

// Tab面板组件
const TabPanel = (props: TabPanelProps) => {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`cruise-tabpanel-${index}`}
      aria-labelledby={`cruise-tab-${index}`}
      {...other}
      style={{ paddingTop: '1rem' }}
    >
      {value === index && <Box>{children}</Box>}
    </div>
  );
};

const CruiseControl: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    waypoints,
    isNavigating,
    isGrappingInitialized,
    isGrappingRunning,
    status,
    error,
    lastAction,
  } = useSelector((state: RootState) => state.robot);

  // 当前选择的Tab
  const [tabValue, setTabValue] = useState(0);
  // 航点名称
  const [waypointName, setWaypointName] = useState('');
  // 选中的航点
  const [selectedWaypoint, setSelectedWaypoint] = useState<string | null>(null);
  // 语音指令
  const [voiceCommand, setVoiceCommand] = useState('');
  // 状态消息
  const [statusMessage, setStatusMessage] = useState<string>('');
  // 识别结果
  const [recognizedCommand, setRecognizedCommand] = useState<{
    commandType: string;
    action?: string;
    destination?: string;
    displayText: string;
  } | null>(null);
  // 确认对话框状态
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  // 加载状态
  const [recognizing, setRecognizing] = useState(false);
  
  // 语音识别状态
  const [isInitializing, setIsInitializing] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [modelAvailable, setModelAvailable] = useState(false);

  // Tab变化处理
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  // 加载航点
  useEffect(() => {
    handleGetWaypoints();
  }, []);

  // 初始化语音识别
  useEffect(() => {
    const checkSpeechSupport = async () => {
      try {
        setIsInitializing(true);
        
        // 检查浏览器API支持
        const isSupported = speechRecognitionService.isSupported();
        setSpeechSupported(isSupported);
        
        if (!isSupported) {
          setStatusMessage('您的浏览器不支持必要的语音识别API');
          setIsInitializing(false);
          return;
        }
        
        // 初始化，这一步会检查模型可用性
        const modelAvailable = await speechRecognitionService.initialize();
        setModelAvailable(modelAvailable);
        
        if (!modelAvailable) {
          setStatusMessage('语音识别模型不可用，请确保模型文件已正确安装');
          setIsInitializing(false);
          return;
        }
        
        // 设置回调
        speechRecognitionService.setOnResult((result) => {
          if (result.error) {
            // 如果有错误，显示错误消息但不更新输入框
            setStatusMessage(`语音识别失败: ${result.error}`);
          } else if (result.text) {
            // 有正常的识别结果，更新输入框
            setVoiceCommand(result.text);
          }
          // 无论结果如何，都确保recognizing状态被重置
          setRecognizing(false);
        });
        
        speechRecognitionService.setOnStatusChange((status) => {
          setStatusMessage(status);
        });
        
        setIsInitializing(false);
      } catch (error: any) {
        console.error('初始化语音识别时出错:', error);
        setStatusMessage(`语音识别初始化失败: ${error.message}`);
        setSpeechSupported(false);
        setIsInitializing(false);
      }
    };

    checkSpeechSupport();
    
    // 组件卸载时停止语音识别
    return () => {
      if (recognizing) {
        speechRecognitionService.stop();
      }
    };
  }, []);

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

  // 航点相关处理函数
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
      setSelectedWaypoint(name);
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

  // 抓取相关处理函数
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

  // 命令识别和执行
  const handleRecognizeCommand = async () => {
    if (!voiceCommand.trim()) return;

    try {
      setRecognizing(true);
      const response = await RobotService.recognizeCommand(voiceCommand);
      
      let displayText = '未知指令';
      
      switch(response.command_type) {
        case 'navigation':
          displayText = `前往${response.destination}`;
          break;
        case 'fixed_action':
          displayText = response.action || '未知指令';
          break;
        case 'unknown':
          displayText = response.message || '未知指令';
          break;
      }
      
      setRecognizedCommand({
        commandType: response.command_type,
        action: response.action,
        destination: response.destination,
        displayText
      });
      
      setConfirmDialogOpen(true);
    } catch (err) {
      console.error('指令识别失败:', err);
      setRecognizedCommand(null);
    } finally {
      setRecognizing(false);
    }
  };

  // 确认对话框关闭
  const handleConfirmClose = () => {
    setConfirmDialogOpen(false);
  };

  // 确认执行指令
  const handleConfirmExecute = async () => {
    setConfirmDialogOpen(false);
    
    if (!recognizedCommand) return;
    
    try {
      switch(recognizedCommand.commandType) {
        case 'navigation':
          if (recognizedCommand.destination) {
            await RobotService.gotoWaypoint(recognizedCommand.destination);
            setSelectedWaypoint(recognizedCommand.destination);
          }
          break;
        case 'fixed_action':
          if (recognizedCommand.action) {
            switch(recognizedCommand.action) {
              case '开始建图':
                await RobotService.startMapping();
                break;
              case '导入地图':
                await RobotService.loadMapping('');
                break;
              case '抓取物品':
                await RobotService.startGrapping();
                break;
              case '标注航点':
                await RobotService.addWaypoint('');
                handleGetWaypoints();
                break;
            }
          }
          break;
      }
      // 清空指令输入框
      setVoiceCommand('');
    } catch (err) {
      console.error('执行指令失败:', err);
    }
  };
  
  // 处理语音按钮点击事件
  const handleSpeechButtonClick = async () => {
    if (recognizing) {
      try {
        await speechRecognitionService.stop();
        setRecognizing(false);
      } catch (error) {
        console.error('停止语音识别出错:', error);
      }
    } else {
      try {
        setStatusMessage('');
        await speechRecognitionService.start();
        setRecognizing(true);
      } catch (error: any) {
        console.error('启动语音识别出错:', error);
        setStatusMessage(`启动语音识别失败: ${error.message}`);
        setRecognizing(false);
      }
    }
  };
  
  return (
    <Box sx={{ width: '100%', mt: 2 }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs 
          value={tabValue} 
          onChange={handleTabChange} 
          variant="fullWidth"
          textColor="primary"
          indicatorColor="primary"
          aria-label="巡航系统功能标签"
        >
          <Tab label="巡航作业" />
          <Tab label="语音控制" />
        </Tabs>
      </Box>
      
      {/* 状态信息显示区 */}
      {error && (
        <Alert severity="error" sx={{ mt: 2, mb: 2 }}>
          {statusMessage}
        </Alert>
      )}
      
      {status === 'loading' && (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 2, p: 2, bgcolor: 'rgba(0, 0, 0, 0.05)', borderRadius: 2 }}>
          <CircularProgress size={24} />
          <Typography variant="body1" sx={{ ml: 2, fontWeight: 'medium' }}>
            {lastAction}中...
          </Typography>
        </Box>
      )}
      
      {isNavigating && (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
          <Chip 
            color="primary" 
            label={`正在导航至: ${selectedWaypoint}`} 
            variant="outlined" 
            sx={{ fontSize: '1rem', py: 1 }}
          />
        </Box>
      )}
      
      {/* 巡航作业面板 */}
      <TabPanel value={tabValue} index={0}>
        <Stack spacing={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" component="h2" gutterBottom>
                系统初始化
              </Typography>
              <Box>
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<InitIcon />}
                  onClick={handleInitGrapping}
                  disabled={isGrappingInitialized || status === 'loading'}
                >
                  初始化巡航系统
                </Button>
                {isGrappingInitialized && (
                  <Chip 
                    color="success" 
                    label="巡航系统已初始化" 
                    variant="outlined" 
                    size="small"
                    sx={{ ml: 2 }}
                  />
                )}
              </Box>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" component="h2" gutterBottom>
                航点管理
              </Typography>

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
                    disabled={!isGrappingInitialized}
                  />
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<AddIcon />}
                    onClick={handleAddWaypoint}
                    disabled={status === 'loading' || !isGrappingInitialized}
                  >
                    添加航点
                  </Button>
                </Box>

                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Button
                    variant="contained"
                    color="success"
                    startIcon={<SaveIcon />}
                    onClick={handleSaveWaypoints}
                    disabled={status === 'loading' || (waypoints?.length === 0) || !isGrappingInitialized}
                  >
                    保存航点
                  </Button>
                  <Button
                    variant="contained"
                    color="error"
                    startIcon={<StopIcon />}
                    onClick={handleStopRobot}
                    disabled={status === 'loading' || !isNavigating}
                  >
                    停止移动
                  </Button>
                </Box>
              </Stack>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" component="h2" gutterBottom>
                航点列表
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
                              disabled={status === 'loading' || !isGrappingInitialized}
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
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" component="h2" gutterBottom>
                抓取控制
              </Typography>

              <Box>
                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'medium' }}>
                  开始抓取任务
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
                {isGrappingRunning && (
                  <Alert severity="info" sx={{ mt: 2 }}>
                    抓取任务正在执行，请等待...
                  </Alert>
                )}
              </Box>
            </CardContent>
          </Card>
        </Stack>
      </TabPanel>
      
      {/* 语音控制面板 */}
      <TabPanel value={tabValue} index={1}>
        <Card>
          <CardContent>
            <Typography variant="h6" component="h2" gutterBottom>
              语音控制
            </Typography>

            <Typography variant="body1" paragraph>
              通过语音指令控制机器人。支持的指令类型：
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: {xs: 'column', md: 'row'}, gap: 2, mb: 2 }}>
              <Box sx={{ flex: 1 }}>
                <Paper elevation={0} variant="outlined" sx={{ p: 2, height: '100%' }}>
                  <Typography variant="subtitle1" gutterBottom fontWeight="medium">
                    预设指令
                  </Typography>
                  <List dense>
                    <ListItem>
                      <ListItemText 
                        primary="开始建图" 
                        secondary="启动仿真建图流程" 
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemText 
                        primary="导入地图" 
                        secondary="加载已保存的地图" 
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemText 
                        primary="抓取物品" 
                        secondary="初始化并执行抓取流程" 
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemText 
                        primary="标注航点" 
                        secondary="在当前位置添加航点" 
                      />
                    </ListItem>
                  </List>
                </Paper>
              </Box>
              <Box sx={{ flex: 1 }}>
                <Paper elevation={0} variant="outlined" sx={{ p: 2, height: '100%' }}>
                  <Typography variant="subtitle1" gutterBottom fontWeight="medium">
                    导航指令
                  </Typography>
                  <List dense>
                    <ListItem>
                      <ListItemText 
                        primary="前往[地点名称]" 
                        secondary="导航到指定位置，例如'去客厅'、'前往航点1'" 
                      />
                    </ListItem>
                    <ListItem>
                      <ListItemText 
                        primary="自然语言支持" 
                        secondary="系统能理解不同表达，如'去客厅'、'移动到厨房'" 
                      />
                    </ListItem>
                  </List>
                </Paper>
              </Box>
            </Box>

            <Alert severity="info" sx={{ mb: 3 }}>
              <Typography variant="body2">
                <strong>使用说明：</strong> 在下方输入框中输入指令，或点击"<VoiceIcon fontSize="small" sx={{ verticalAlign: 'middle' }} />"按钮进行语音输入，
                然后点击"发送指令"按钮，系统将识别您的意图并显示确认对话框。
                确认后系统将执行相应操作，取消则可重新输入指令。
              </Typography>
            </Alert>

            {!speechSupported && (
              <Alert severity="warning" sx={{ mb: 3 }}>
                <Typography variant="body2">
                  <strong>语音功能不可用：</strong> 您的浏览器可能不支持语音识别，或者模型文件无法访问。
                  请尝试使用Chrome或Edge浏览器，或者<a href="/models/model-check.html" target="_blank">检查模型文件</a>。
                </Typography>
              </Alert>
            )}

            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              <TextField
                label="输入中文指令"
                variant="outlined"
                fullWidth
                value={voiceCommand}
                onChange={(e) => setVoiceCommand(e.target.value)}
                placeholder="例如：'前往客厅'、'开始建图'、'标记当前位置为厨房'"
                sx={{ flexGrow: 1 }}
                disabled={recognizing || isInitializing}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && voiceCommand.trim()) {
                    handleRecognizeCommand();
                  }
                }}
              />
              <Tooltip title={recognizing ? "点击停止录音" : "点击开始语音输入"}>
                <span>
                  <Button
                    variant="contained"
                    color={recognizing ? "error" : "primary"}
                    startIcon={recognizing ? <MicOffIcon /> : <VoiceIcon />}
                    onClick={handleSpeechButtonClick}
                    disabled={isInitializing || !speechSupported}
                    sx={{ minWidth: '120px' }}
                  >
                    {recognizing ? '停止录音' : '点击说话'}
                  </Button>
                </span>
              </Tooltip>
              <Button
                variant="contained"
                color="primary"
                startIcon={recognizing ? <CircularProgress size={20} color="inherit" /> : <SendIcon />}
                onClick={handleRecognizeCommand}
                disabled={!voiceCommand.trim() || status === 'loading' || recognizing || isInitializing}
              >
                发送指令
              </Button>
            </Box>
            
            {isInitializing && (
              <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'rgba(255, 152, 0, 0.1)', py: 1, borderRadius: 1 }}>
                <DownloadingIcon color="warning" />
                <Typography variant="body2" color="warning.main" sx={{ ml: 1 }}>
                  正在加载语音识别模型，首次加载可能需要一些时间...
                </Typography>
              </Box>
            )}
            
            {/* 录音状态显示 */}
            {recognizing && (
              <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'rgba(244, 67, 54, 0.1)', py: 1, borderRadius: 1 }}>
                <CircularProgress size={20} color="error" />
                <Typography variant="body2" color="error" sx={{ ml: 1 }}>
                  正在录音，请说话...（5秒后自动停止）
                </Typography>
              </Box>
            )}
            
            {/* 当有状态消息但不是在初始化时显示 */}
            {statusMessage && !isInitializing && (
              <Box sx={{ mt: 2 }}>
                <Alert severity="info" variant="outlined">
                  {statusMessage}
                  {statusMessage.includes('模型') && (
                    <Box mt={1}>
                      <a href="/models/model-check.html" target="_blank">点击此处检查模型文件</a>
                    </Box>
                  )}
                </Alert>
              </Box>
            )}
          </CardContent>
        </Card>
      </TabPanel>

      {/* 指令确认对话框 */}
      <Dialog
        open={confirmDialogOpen}
        onClose={handleConfirmClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">
          {"确认执行指令"}
        </DialogTitle>
        <DialogContent>
          {recognizedCommand?.commandType === 'unknown' ? (
            <Alert severity="warning" sx={{ mb: 2 }}>
              无法识别您的指令，请尝试更明确的表述。
            </Alert>
          ) : (
            <DialogContentText id="alert-dialog-description">
              系统识别到您想要执行的指令是：<Typography component="span" fontWeight="bold">{recognizedCommand?.displayText}</Typography>
              <br />
              确定要执行该指令吗？
            </DialogContentText>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleConfirmClose} color="inherit">取消</Button>
          <Button 
            onClick={handleConfirmExecute} 
            autoFocus
            disabled={recognizedCommand?.commandType === 'unknown'}
            color="primary"
            variant="contained"
          >
            确认执行
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CruiseControl; 