import axios from 'axios';

export interface SpeechRecognitionResult {
  text: string;
  confidence?: number;
  error?: string; // 添加错误信息字段
}

export interface ISpeechRecognitionService {
  initialize(): Promise<boolean>;
  start(): Promise<void>;
  stop(): Promise<void>;
  isSupported(): boolean;
  isActive(): boolean;
  setOnResult(callback: (result: SpeechRecognitionResult) => void): void;
  setOnStatusChange(callback: (status: string) => void): void;
}

// 实现后端语音识别服务
class RemoteSpeechRecognitionService implements ISpeechRecognitionService {
  private mediaRecorder: MediaRecorder | null = null;
  private audioContext: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private initialized: boolean = false;
  private active: boolean = false;
  private recordingTimeout: NodeJS.Timeout | null = null;
  private chunks: Blob[] = [];
  private onResult: (result: SpeechRecognitionResult) => void = () => {};
  private onStatusChange: (status: string) => void = () => {};
  private recordingDuration: number = 5000; // 5秒录音时间

  /**
   * 初始化语音识别服务
   */
  async initialize(): Promise<boolean> {
    if (this.initialized) {
      return true;
    }

    try {
      // 检查浏览器支持
      if (!this.isSupported()) {
        throw new Error('您的浏览器不支持音频录制');
      }
      
      this.initialized = true;
      this.onStatusChange('语音识别服务已初始化');
      return true;
    } catch (error: any) {
      console.error('初始化语音识别服务失败:', error);
      this.onStatusChange(`语音识别服务初始化失败: ${error.message}`);
      return false;
    }
  }

  /**
   * 开始语音录制
   */
  async start(): Promise<void> {
    if (this.active) {
      return;
    }

    if (!this.initialized) {
      try {
        const initialized = await this.initialize();
        if (!initialized) {
          throw new Error('语音识别服务初始化失败');
        }
      } catch (error: any) {
        this.onStatusChange(`语音识别服务初始化失败: ${error.message}`);
        throw error;
      }
    }

    try {
      // 请求麦克风权限
      this.onStatusChange('正在请求麦克风权限...');
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 16000,
          channelCount: 1,
        },
        video: false,
      });
      
      // 清空之前的音频块
      this.chunks = [];
      
      // 创建MediaRecorder
      this.mediaRecorder = new MediaRecorder(this.stream);
      
      // 收集音频数据
      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.chunks.push(event.data);
        }
      };
      
      // 录音结束时发送到后端
      this.mediaRecorder.onstop = async () => {
        this.onStatusChange('处理语音数据中...');
        
        try {
          // 合并音频块
          const audioBlob = new Blob(this.chunks, { type: this.mediaRecorder?.mimeType || 'audio/webm' });
      
          // 转换为Base64
          const reader = new FileReader();
          reader.readAsDataURL(audioBlob);
          reader.onloadend = async () => {
            const base64data = reader.result as string;
            // 移除Base64前缀 (e.g., "data:audio/webm;base64,")
            const base64Audio = base64data.split(',')[1];
            
        try {
              // 创建axios实例
              const API_BASE_URL = 'http://localhost:8000/api';
              const api = axios.create({
                baseURL: API_BASE_URL,
                headers: {
                  'Content-Type': 'application/json',
                },
                timeout: 10000, // 设置10秒超时
              });
          
              // 发送到后端
              const response = await api.post('/analyzer/recognize-speech', {
                audio_data: base64Audio,
                format: this.mediaRecorder?.mimeType || 'audio/webm'
              });
              
              if (response.data && response.data.status === 200 && response.data.text) {
                this.onStatusChange('语音识别完成');
                this.onResult({
                  text: response.data.text,
                  confidence: 1.0 // 后端未提供置信度，使用默认值
                });
              } else {
                const errorMsg = response.data.error || '未知错误';
                this.onStatusChange(`语音识别失败: ${errorMsg}`);
                this.onResult({
                  text: '',
                  confidence: 0,
                  error: errorMsg
                });
          }
            } catch (error: any) {
              const errorMsg = error.message || '未知错误';
              console.error('语音识别请求失败:', error);
              this.onStatusChange(`语音识别失败: ${errorMsg}`);
              this.onResult({
                text: '',
                confidence: 0,
                error: errorMsg
              });
            } finally {
              // 确保无论成功还是失败都会重置状态
              this.resetState();
            }
          };
        } catch (error: any) {
          const errorMsg = error.message || '未知错误';
          console.error('处理音频数据失败:', error);
          this.onStatusChange(`处理音频数据失败: ${errorMsg}`);
          
          // 通知结果处理器（显示错误信息）
          this.onResult({
            text: '',
            confidence: 0,
            error: errorMsg
      });
      
          // 重置状态
          this.resetState();
        }
      };
      
      // 开始录音
      this.mediaRecorder.start();
      this.active = true;
      this.onStatusChange('正在录音...');
      
      // 设置录音时间（5秒后自动停止）
      this.recordingTimeout = setTimeout(() => {
        if (this.active) {
          this.stop();
        }
      }, this.recordingDuration);
      
    } catch (error: any) {
      console.error('启动语音录制失败:', error);
      this.onStatusChange(`启动语音录制失败: ${error.message}`);
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        this.onStatusChange('麦克风访问被拒绝，请检查浏览器权限设置');
      }
      
      // 确保在出错时重置状态
      this.resetState();
      throw error;
    }
  }

  /**
   * 重置所有状态
   */
  private resetState(): void {
    this.active = false;
    this.chunks = [];
    
    // 停止媒体流
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    
    // 清除超时定时器
    if (this.recordingTimeout) {
      clearTimeout(this.recordingTimeout);
      this.recordingTimeout = null;
    }
  }

  /**
   * 停止语音录制
   */
  async stop(): Promise<void> {
    if (!this.active) {
      return;
    }

    try {
      // 清除超时定时器
      if (this.recordingTimeout) {
        clearTimeout(this.recordingTimeout);
        this.recordingTimeout = null;
      }
      
      // 停止录音
      if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
        this.mediaRecorder.stop();
        this.onStatusChange('录音已停止，正在处理...');
      }
      
      // 停止媒体流
      if (this.stream) {
        this.stream.getTracks().forEach(track => track.stop());
        this.stream = null;
      }
      
    } catch (error: any) {
      console.error('停止语音录制出错:', error);
      this.onStatusChange(`停止录音失败: ${error.message}`);
      // 确保在异常情况下也会重置状态
      this.resetState();
    }
  }

  /**
   * 检查浏览器是否支持语音录制
   */
  isSupported(): boolean {
    return !!(
      window.MediaRecorder && 
      navigator.mediaDevices && 
      navigator.mediaDevices.getUserMedia
    );
  }

  /**
   * 检查语音录制是否处于活动状态
   */
  isActive(): boolean {
    return this.active;
  }

  /**
   * 设置识别结果回调函数
   */
  setOnResult(callback: (result: SpeechRecognitionResult) => void): void {
    this.onResult = callback;
  }

  /**
   * 设置状态变化回调函数
   */
  setOnStatusChange(callback: (status: string) => void): void {
    this.onStatusChange = callback;
  }
}

// 创建并导出语音识别服务实例
export const speechRecognitionService: ISpeechRecognitionService = new RemoteSpeechRecognitionService(); 