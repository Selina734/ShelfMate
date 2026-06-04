# 📘 SE 项目 API 文档（自动同步后端代码）

> **项目目录结构**
>
> - Django 项目名：`SE`
> - 子应用：
>   - `mapping`：负责仿真与建图控制
>   - `grapping`：负责抓取控制
>   - `navigate`：负责导航与航点管理
> - 接口前缀：
>   - Mapping：`/api/mapping/`
>   - Grapping：`/api/grapping/`
>   - Navigate：`/api/navigate/`

------

## 1. Mapping 仿真与建图控制接口

所有接口均为 **POST**，请求体为JSON，响应体为JSON。

| 接口名                | URL                                | 请求体示例                | 说明                     |
|----------------------|------------------------------------|--------------------------|--------------------------|
| 启动仿真             | /api/mapping/start_simulation      | `{ "start": true }`      | 启动仿真                 |
| 停止仿真             | /api/mapping/stop_simulation       | `{ "quit": true }`       | 停止仿真                 |
| 开始建图             | /api/mapping/start_mapping         | `{ "run": true }`        | 启动建图                 |
| 保存地图             | /api/mapping/save_mapping          | `{ "save": true }`       | 保存地图                 |
| 加载地图             | /api/mapping/load_mapping          | `{ "load": true }`       | 加载地图                 |
| 卸载地图             | /api/mapping/unload_mapping        | `{ "unload": true }`     | 卸载地图                 |
| 停止并保存建图       | /api/mapping/stop_and_save_mapping | `{ "stop": true }` | 停止建图并保存地图 |

**响应示例**（成功）：
```json
{
  "status": 200,
  "message": "操作成功"
}
```
**失败时**会有不同的`status`和`message`，如400/404/410/500等。

------

## 2. Grapping 抓取控制接口

所有接口均为 **POST**，请求体为JSON，响应体为JSON。

| 接口名      | URL                          | 请求体示例         | 说明         |
|-------------|------------------------------|--------------------|--------------|
| 初始化抓取  | /api/grapping/init_grapping  | `{ "init": true }` | 初始化抓取   |
| 启动抓取    | /api/grapping/start_grapping | `{ "run": true }`  | 启动抓取任务 |

**响应示例**同上。

------

## 3. Navigate 航点管理与导航接口

### 3.1 添加航点

- **URL**：`/api/navigate/add_waypoint`
- **方法**：POST
- **请求体**：
  ```json
  { "name": "waypoint1" }
  ```
  （name可选，若不填则自动命名）

- **说明**：
  - 航点名只与当前会话内存中的waypoints列表做重名校验，不与XML文件做比对。
  - 如果名称重复，接口会返回400错误：
    ```json
    { "status": 400, "message": "航点名 \"waypoint1\" 已存在，请更换名称" }
    ```

- **响应体**（成功）：
  ```json
  {
    "status": 200,
    "message": "航点添加成功",
    "waypoint": {
      "name": "waypoint1",
      "position": { "x": ..., "y": ..., "z": ... },
      "orientation": { "x": ..., "y": ..., "z": ..., "w": ... }
    }
  }
  ```

------

### 3.2 保存所有航点（XML）

- **URL**：`/api/navigate/save_waypoints`
- **方法**：POST
- **请求体**：
  ```json
  { "save": true }
  ```
- **说明**：将所有航点保存为`waypoints.xml`，格式与Waterplus一致。

- **响应体**：
  ```json
  {
    "status": 200,
    "message": "航点XML保存成功"
  }
  ```

------

### 3.3 获取所有航点（从XML读取，返回JSON）

- **URL**：`/api/navigate/get_waypoints`
- **方法**：GET
- **响应体**：
  ```json
  {
    "status": 200,
    "message": "从XML获取航点成功",
    "waypoints": [
      {
        "name": "start",
        "position": { "x": 1.0, "y": 2.0, "z": 0.0 },
        "orientation": { "x": 0.0, "y": 0.0, "z": 0.0, "w": 1.0 }
      },
      ...
    ]
  }
  ```

------

### 3.4 导航到指定航点

- **URL**：`/api/navigate/goto_waypoint`
- **方法**：POST
- **请求体**：
  ```json
  { "name": "waypoint1" }
  ```
- **说明**：检查waypoints.xml中是否存在该航点，存在则发布导航指令到ROS。
- **响应体**（成功）：
  ```json
  {
    "status": 200,
    "message": "已发送导航到 waypoint1 的指令"
  }
  ```
- **响应体**（航点不存在）：
  ```json
  {
    "status": 404,
    "message": "航点 waypoint1 不存在"
  }
  ```
- **响应体**（航点文件不存在）：
  ```json
  {
    "status": 404,
    "message": "航点文件 .../waypoints.xml 不存在"
  }
  ```

------

### 3.5 停止机器人移动（可选）

- **URL**：`/api/navigate/stop_robot`
- **方法**：POST
- **说明**：向 `/sm/nav/cmd` 发布 `data: 'stop'`，让机器人立即停止移动。
- **响应体**（成功）：
  ```json
  {
    "status": 200,
    "message": "已发送停止指令"
  }
  ```
- **说明**：该接口已实现但默认未被前端调用，如需启用请联系开发者。

------

## 4. Command Analyzer 指令识别接口

该接口用于接收前端发送的中文指令字符串，并通过大语言模型识别用户意图。

- **URL**：`/api/analyzer/recognize-command`
- **方法**：POST
- **请求体**：
  ```json
  { "command": "中文指令字符串" }
  ```
  （`command` 为用户输入的任意中文指令，例如："开始建图"、"去客厅"、"给我标注个航点" 等）

- **说明**：
  - 支持识别预设固定动作：`开始建图`、`导入地图`、`抓取物品`、`标注航点`。
  - 支持识别导航意图：`前往[目的地]`，能够从命令中提取目的地（例如，用户说"去客厅"，识别为"前往客厅"）。即使目的地是`航点`（如"前往航点"），也能正确识别。
  - 如果命令不匹配任何预设意图，或意图模糊，将识别为`未知指令`。

- **响应体**（成功）：
  ```json
  {
    "command_type": "fixed_action",
    "action": "开始建图"
  }
  ```
  （`识别到的意图` 可能是上述固定动作，或`前往[目的地]`格式，或`未知指令`）

- **响应体**（失败或错误）：
  ```json
  {
    "error": "错误信息"
  }
  ```

------

## 5. Speech Recognition 语音识别接口

该接口用于接收前端发送的语音数据，通过后端进行语音识别，返回识别结果文本。

- **URL**：`/api/analyzer/recognize-speech`
- **方法**：POST
- **请求体**：
  ```json
  { 
    "audio_data": "base64编码的音频数据",
    "format": "audio/webm" 
  }
  ```
  （`audio_data` 为前端录制的约5秒语音数据的base64编码，`format`为音频格式）

- **说明**：
  - 前端负责采集约5秒的语音数据，编码后发送给后端
  - 后端使用Python进行语音识别处理
  - 支持中文语音识别

- **响应体**（成功）：
  ```json
  {
    "status": 200,
    "text": "识别出的文本内容"
  }
  ```

- **响应体**（失败或错误）：
  ```json
  {
    "status": 500,
    "error": "错误信息"
  }
  ```

------

## 6. 公共返回状态码

| 状态码 | 含义                         |
| ------ | ---------------------------- |
| 200    | 操作成功                     |
| 400    | 请求体格式错误（非 JSON）/航点重名 |
| 404    | 无效的 action 类型/航点不存在|
| 410    | 控制指令参数缺失             |
| 500    | ROS 初始化失败或命令执行失败 / API调用失败 |
| 402    | 地图保存失败                 |
| 403    | 地图保存成功但关闭 RViz 失败 |

------

## 7. 其它说明

- 所有接口均为RESTful风格，推荐使用`Content-Type: application/json`。
- 航点的保存和读取均以`waypoints.xml`为准，JSON格式仅用于前后端交互。
- 若需扩展接口或调整参数，请参考各app下的`urls.py`和`views_*.py`源码。
