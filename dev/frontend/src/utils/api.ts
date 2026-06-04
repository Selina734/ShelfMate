import axios from 'axios';
import { runInContext } from 'vm';

const API_BASE_URL = 'http://localhost:8000/api';

// 创建axios实例
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 状态码对应的错误信息映射
export const statusCodeMessages = {
  400: '请求参数错误',
  404: '无效的操作类型/航点不存在',
  410: '控制指令参数缺失',
  402: '地图保存失败',
  403: '地图保存成功但关闭RViz失败',
  500: '服务器错误或命令执行失败'
};

// 添加响应拦截器
api.interceptors.response.use(
  (response) => {
    // 状态码为200，检查响应体中的status字段
    if (response.data && typeof response.data.status === 'number') {
      // 如果响应体中的status不是200，封装错误信息
      if (response.data.status !== 200) {
        const errorMessage = response.data.message || statusCodeMessages[response.data.status] || '未知错误';
        const formattedError = {
          statusCode: response.data.status,
          message: errorMessage,
          originalResponse: response.data
        };
        return Promise.reject(formattedError);
      }
    }
    return response;
  },
  (error) => {
    // 处理非200 HTTP状态码
    if (error.response) {
      const httpStatus = error.response.status;
      const errorMessage = statusCodeMessages[httpStatus] || '服务器连接失败';
      const formattedError = {
        statusCode: httpStatus,
        message: errorMessage,
        originalResponse: error.response.data
      };
      return Promise.reject(formattedError);
    }
    return Promise.reject({
      statusCode: 0,
      message: '网络连接失败',
      originalError: error
    });
  }
);

// 接口响应类型
export interface ApiResponse {
  status: number;
  message: string;
  waypoints?: Waypoint[];
  extra?: any;
}

// 命令识别响应类型
export interface CommandRecognizeResponse {
  command_type: 'navigation' | 'fixed_action' | 'unknown';
  action?: string;
  destination?: string;
  message?: string;
}

// 航点类型
export interface Waypoint {
  name: string;
  position: {
    x: number;
    y: number;
    z: number;
  };
  orientation: {
    x: number;
    y: number;
    z: number;
    w: number;
  };
}

// API服务类
export const RobotService = {
  // 命令识别API
  recognizeCommand: async (command: string): Promise<CommandRecognizeResponse> => {
    const response = await api.post<CommandRecognizeResponse>('/analyzer/recognize-command', { command });
    return response.data;
  },

  // 映射(Mapping)相关API
  startSimulation: async (): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/mapping/start_simulation', { start: true });
    return response.data;
  },

  stopSimulation: async (): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/mapping/stop_simulation', { quit: true });
    return response.data;
  },

  startMapping: async (): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/mapping/start_mapping', { run: true });
    return response.data;
  },

  saveMapping: async (): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/mapping/save_mapping', { save: true });
    return response.data;
  },

  loadMapping: async (mapName?: string): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/mapping/load_mapping', { 
      load: true,
      map_name: mapName 
    });
    return response.data;
  },

  unloadMapping: async (): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/mapping/unload_mapping', { unload: true });
    return response.data;
  },

  stopAndSaveMapping: async (): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/mapping/stop_and_save_mapping', {
      stop: true,
    });
    return response.data;
  },

  // 抓取(Grapping)相关API
  initGrapping: async (): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/grapping/init_grapping', { init: true });
    return response.data;
  },

  startGrapping: async (): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/grapping/start_grapping', { 
      run: true
    });
    return response.data;
  },

  // 导航(Navigate)相关API
  addWaypoint: async (name?: string): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/navigate/add_waypoint_new', { 
      name: name 
    });
    return response.data;
  },

  saveWaypoints: async (): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/navigate/save_waypoints', { 
      save: true 
    });
    return response.data;
  },

  getWaypoints: async (): Promise<ApiResponse> => {
    const response = await api.get<ApiResponse>('/navigate/get_waypoints');
    return response.data;
  },

  gotoWaypoint: async (name: string): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/navigate/goto_waypoint', { 
      name: name 
    });
    return response.data;
  },

  stopRobot: async (): Promise<ApiResponse> => {
    const response = await api.post<ApiResponse>('/navigate/stop_robot', {});
    return response.data;
  },
};

export default RobotService;