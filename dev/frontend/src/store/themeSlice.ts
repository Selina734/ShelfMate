import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ThemeState } from '../types';

// 初始状态
const initialState: ThemeState = {
  mode: 'light',
};

// 创建主题Slice
const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    toggleTheme: (state) => {
      state.mode = state.mode === 'light' ? 'dark' : 'light';
    },
    setThemeMode: (state, action: PayloadAction<'light' | 'dark'>) => {
      state.mode = action.payload;
    },
  },
});

export const { toggleTheme, setThemeMode } = themeSlice.actions;
export default themeSlice.reducer; 