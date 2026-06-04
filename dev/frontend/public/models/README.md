# Vosk语音识别模型

## 中文模型下载指南

为了使语音识别在浏览器中工作，需要下载Vosk语音识别模型。

1. 访问 https://alphacephei.com/vosk/models 获取最新的中文模型
2. 下载 `vosk-model-small-cn-x.x.x.tar.gz` 最新版本的小型中文模型
3. 解压文件内容到 `vosk-model-small-zh-cn` 目录中
4. 确保模型文件和目录结构如下：
   ```
   /models
     /vosk-model-small-zh-cn
       /am
       /conf
       /graph
       /ivector
       /rescore
       final.mdl
       graph.fst
       ...等其他文件
   ```

## 为什么使用Vosk？

Vosk提供了基于WebAssembly的纯前端语音识别解决方案，可以：

1. 在不支持Web Speech API的浏览器中工作
2. 完全在客户端处理语音识别，无需将音频发送到服务器
3. 支持多种语言，包括中文
4. 在没有互联网连接的情况下依然能够工作

## 警告

语音模型文件较大（约50-100MB），首次加载可能需要较长时间。 