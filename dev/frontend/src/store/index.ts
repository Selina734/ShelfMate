import { configureStore } from '@reduxjs/toolkit';
import robotReducer from './robotSlice';

// 配置全局状态存储
export const store = configureStore({
  reducer: {
    robot: robotReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch; 