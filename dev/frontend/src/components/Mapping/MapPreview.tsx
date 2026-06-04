import React from 'react';
import { Box, Paper, Typography, useTheme } from '@mui/material';
import MapIcon from '@mui/icons-material/Map';
import { motion } from 'framer-motion';

interface MapPreviewProps {
  previewImage?: string;
  status: 'idle' | 'mapping' | 'completed';
}

const MapPreview: React.FC<MapPreviewProps> = ({ previewImage, status }) => {
  const theme = useTheme();
  
  // 根据状态显示不同的预览图或提示
  const renderContent = () => {
    if (status === 'idle') {
      return (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            height: '100%',
            p: 4,
          }}
        >
          <MapIcon sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
          <Typography variant="body1" align="center" color="text.secondary">
            点击"开始建图"按钮开始生成地图
          </Typography>
        </Box>
      );
    }
    
    if (status === 'mapping') {
      return (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            height: '100%',
            p: 4,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* 模拟建图过程的动态效果 */}
          <Box 
            sx={{ 
              position: 'absolute',
              inset: 0,
              background: `repeating-linear-gradient(
                45deg,
                ${theme.palette.primary.main}22,
                ${theme.palette.primary.main}22 10px,
                ${theme.palette.primary.main}11 10px,
                ${theme.palette.primary.main}11 20px
              )`,
              animation: 'moveBackground 20s linear infinite',
              '@keyframes moveBackground': {
                '0%': { backgroundPosition: '0 0' },
                '100%': { backgroundPosition: '100px 100px' },
              },
            }} 
          />
          
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Typography variant="body1" align="center" color="text.primary" sx={{ mb: 1, fontWeight: 500 }}>
              建图进行中...
            </Typography>
            <Typography variant="body2" align="center" color="text.secondary">
              机器人正在探索环境并生成地图
            </Typography>
          </Box>
        </Box>
      );
    }
    
    // 完成状态，显示预览图
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100%',
          position: 'relative',
        }}
      >
        {previewImage ? (
          <Box 
            component="img"
            src={previewImage}
            alt="地图预览"
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              borderRadius: 1,
            }}
          />
        ) : (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              height: '100%',
              p: 4,
              bgcolor: theme.palette.action.hover,
            }}
          >
            <MapIcon sx={{ fontSize: 60, color: theme.palette.primary.main, mb: 2 }} />
            <Typography variant="body1" align="center" sx={{ fontWeight: 500 }}>
              地图已生成完成
            </Typography>
          </Box>
        )}
      </Box>
    );
  };
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      style={{ height: '100%' }}
    >
      <Paper
        elevation={0}
        sx={{
          height: '100%',
          minHeight: 300,
          display: 'flex',
          flexDirection: 'column',
          borderRadius: 2,
          overflow: 'hidden',
          border: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Box
          sx={{
            p: 1.5,
            borderBottom: `1px solid ${theme.palette.divider}`,
            bgcolor: theme.palette.background.paper,
          }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
            地图预览
          </Typography>
        </Box>
        
        <Box sx={{ flexGrow: 1, bgcolor: theme.palette.background.paper }}>
          {renderContent()}
        </Box>
      </Paper>
    </motion.div>
  );
};

export default MapPreview; 