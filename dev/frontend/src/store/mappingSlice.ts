import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { MapHistoryItem, MappingState } from '../types';
import { v4 as uuidv4 } from 'uuid';

// 样例历史数据
const sampleHistory: MapHistoryItem[] = [
  {
    id: uuidv4(),
    name: '仓库A区域地图',
    date: '2024-04-12',
    previewUrl: '/sample-map-1.png',
  },
  {
    id: uuidv4(),
    name: '仓库B区域地图',
    date: '2024-04-10',
    previewUrl: '/sample-map-2.png',
  },
];

// 初始状态
const initialState: MappingState = {
  status: 'idle',
  progress: 0,
  mapHistory: sampleHistory,
};

// 创建建图Slice
const mappingSlice = createSlice({
  name: 'mapping',
  initialState,
  reducers: {
    startMapping: (state) => {
      state.status = 'mapping';
      state.progress = 0;
    },
    updateProgress: (state, action: PayloadAction<number>) => {
      state.progress = action.payload;
      // 当进度达到100%时自动完成
      if (state.progress >= 100) {
        state.status = 'completed';
      }
    },
    completeMapping: (state) => {
      state.status = 'completed';
      state.progress = 100;
    },
    resetMapping: (state) => {
      state.status = 'idle';
      state.progress = 0;
    },
    saveMap: (state, action: PayloadAction<{ name: string, previewUrl?: string }>) => {
      const newMap: MapHistoryItem = {
        id: uuidv4(),
        name: action.payload.name,
        date: new Date().toISOString().split('T')[0],
        previewUrl: action.payload.previewUrl,
      };
      state.mapHistory.unshift(newMap);
      state.status = 'idle';
      state.progress = 0;
    },
  },
});

export const { 
  startMapping, 
  updateProgress, 
  completeMapping, 
  resetMapping,
  saveMap
} = mappingSlice.actions;

export default mappingSlice.reducer; 