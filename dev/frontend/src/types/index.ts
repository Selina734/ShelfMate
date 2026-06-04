// 定义应用状态类型
export interface RootState {
  theme: ThemeState;
  mapping: MappingState;
}

// 主题状态
export interface ThemeState {
  mode: 'light' | 'dark';
}

// 建图状态
export interface MappingState {
  status: 'idle' | 'mapping' | 'completed';
  progress: number;
  mapHistory: MapHistoryItem[];
}

// 地图历史记录项
export interface MapHistoryItem {
  id: string;
  name: string;
  date: string;
  previewUrl?: string;
}

// 导航卡片类型
export interface NavCardProps {
  title: string;
  icon: React.ReactNode;
  description: string;
  to: string;
  color: string;
} 