import React, { useState } from 'react';
import { 
  Box, 
  Button, 
  Paper, 
  Typography, 
  useTheme, 
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Tooltip,
  IconButton
} from '@mui/material';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import SaveIcon from '@mui/icons-material/Save';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import { motion } from 'framer-motion';
import { useDispatch } from 'react-redux';
import { startMapping, saveMap, resetMapping } from '../../store/mappingSlice';

interface ControlPanelProps {
  status: 'idle' | 'mapping' | 'completed';
}

const ControlPanel: React.FC<ControlPanelProps> = ({ status }) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const [openSaveDialog, setOpenSaveDialog] = useState(false);
  const [mapName, setMapName] = useState('');
  const [helpDialogOpen, setHelpDialogOpen] = useState(false);
  
  const handleStartMapping = () => {
    dispatch(startMapping());
    // 这里可以调用后端接口开始建图
    console.log('开始建图');
    
    // 模拟进度更新 - 在实际应用中应该通过后端API或WebSocket获取进度
    let progress = 0;
    const interval = setInterval(() => {
      progress += 5;
      if (progress > 100) {
        clearInterval(interval);
      } else {
        // 更新进度
        dispatch({ type: 'mapping/updateProgress', payload: progress });
      }
    }, 1000);
  };
  
  const handleSaveMap = () => {
    if (mapName.trim()) {
      dispatch(saveMap({ name: mapName }));
      setOpenSaveDialog(false);
      setMapName('');
      // 这里可以调用后端保存地图的接口
      console.log('保存地图', mapName);
    }
  };
  
  const handleResetMapping = () => {
    dispatch(resetMapping());
    // 这里可以调用后端重新建图的接口
    console.log('重新建图');
  };
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Paper
        elevation={0}
        sx={{
          p: 3,
          borderRadius: 2,
          border: `1px solid ${theme.palette.divider}`,
          backgroundColor: theme.palette.background.paper,
        }}
      >
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          mb: 2 
        }}>
          <Typography variant="h6" sx={{ fontWeight: 500 }}>
            建图控制
          </Typography>
          
          <Tooltip title="帮助信息">
            <IconButton 
              size="small"
              onClick={() => setHelpDialogOpen(true)}
              color="primary"
            >
              <HelpOutlineIcon />
            </IconButton>
          </Tooltip>
        </Box>
        
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
          {status === 'idle' && (
            <Button
              variant="contained"
              color="primary"
              size="large"
              fullWidth
              startIcon={<PlayArrowIcon />}
              onClick={handleStartMapping}
              sx={{ py: 1.5, borderRadius: 2 }}
            >
              开始建图
            </Button>
          )}
          
          {status === 'mapping' && (
            <Button
              variant="contained"
              color="primary"
              fullWidth
              disabled
              sx={{ py: 1.5, borderRadius: 2 }}
            >
              建图进行中...
            </Button>
          )}
          
          {status === 'completed' && (
            <>
              <Button
                variant="contained"
                color="primary"
                size="large"
                fullWidth
                startIcon={<SaveIcon />}
                onClick={() => setOpenSaveDialog(true)}
                sx={{ py: 1.5, borderRadius: 2 }}
              >
                保存地图
              </Button>
              
              <Button
                variant="outlined"
                color="secondary"
                size="large"
                fullWidth
                startIcon={<RestartAltIcon />}
                onClick={handleResetMapping}
                sx={{ py: 1.5, borderRadius: 2 }}
              >
                重新建图
              </Button>
            </>
          )}
        </Box>
        
        <Typography 
          variant="body2" 
          color="text.secondary" 
          sx={{ mt: 2, fontSize: '0.8rem' }}
        >
          {status === 'idle' && '点击按钮开始建图过程，机器人将开始探索和扫描环境。'}
          {status === 'mapping' && '机器人正在扫描环境，请保持机器人周围环境稳定。'}
          {status === 'completed' && '建图已完成，您可以保存地图或重新开始建图过程。'}
        </Typography>
      </Paper>
      
      {/* 保存地图对话框 */}
      <Dialog 
        open={openSaveDialog} 
        onClose={() => setOpenSaveDialog(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>保存地图</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="地图名称"
            type="text"
            fullWidth
            variant="outlined"
            value={mapName}
            onChange={(e) => setMapName(e.target.value)}
            placeholder="输入地图名称"
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenSaveDialog(false)} color="primary">
            取消
          </Button>
          <Button onClick={handleSaveMap} color="primary" variant="contained" disabled={!mapName.trim()}>
            保存
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* 帮助对话框 */}
      <Dialog
        open={helpDialogOpen}
        onClose={() => setHelpDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>建图帮助</DialogTitle>
        <DialogContent>
          <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 500 }}>
            建图流程说明:
          </Typography>
          <Typography variant="body2" paragraph>
            1. 点击"开始建图"按钮启动机器人建图功能
          </Typography>
          <Typography variant="body2" paragraph>
            2. 机器人会开始移动并扫描周围环境，自动构建地图
          </Typography>
          <Typography variant="body2" paragraph>
            3. 建图过程中请确保环境光线充足，避免过多移动物体
          </Typography>
          <Typography variant="body2" paragraph>
            4. 建图完成后，您可以保存地图或重新开始建图过程
          </Typography>
          <Typography variant="body2" paragraph>
            5. 保存地图时需要输入名称以便后续查找和管理
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setHelpDialogOpen(false)} color="primary">
            关闭
          </Button>
        </DialogActions>
      </Dialog>
    </motion.div>
  );
};

export default ControlPanel; 