from concurrent.futures import ProcessPoolExecutor
import multiprocessing
import subprocess
import os
# import commands
# from commands import command_map
from . import commands
from .commands import command_map
import json
from django.http import JsonResponse

class ROSClient:
    def __init__(self):
        self.executor = None
        self.active_processes = {}

    def init_executor(self):
        """初始化执行器，确保执行器只初始化一次"""
        global executor
        if executor is None:
            executor = ProcessPoolExecutor(max_workers=2)
        try:
            # 尝试执行一个任务，看看executor是否还活跃
            executor.submit(lambda: None)
        except RuntimeError:
            # 如果执行器已经关闭，重新初始化一个新的执行器
            print("Executor has been shut down, reinitializing executor.")
            executor = ProcessPoolExecutor(max_workers=2)

    def run_ros_command(self, command, process_id):
        """在后台运行ROS命令并管理进程"""
        try:
            print(f"Running command: {command}")
            process = subprocess.Popen(
                command,
                shell=True,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE
            )
            self.active_processes[process_id] = process
            
            stdout, stderr = process.communicate()
            
            # 记录输出
            print(f"Process {process_id} completed")
            print("STDOUT:", stdout.decode())
            print("STDERR:", stderr.decode())
            
            return process.returncode, stdout.decode(), stderr.decode()
        finally:
            self.active_processes.pop(process_id, None)

    def stop_ros_process(self, process_id):
        """停止某个ROS进程"""
        if process_id and process_id in self.active_processes:
            process = self.active_processes[process_id]
            process.terminate()
            self.active_processes.pop(process_id)

    def init_ros_environment(self):
        """初始化ROS环境, 并将环境变量导入当前进程"""
        def get_ros_env():
            # 用 bash 启动子进程，source ROS setup，然后打印所有环境变量
            command = commands.SETUP_ROS_ENVS
            process = subprocess.Popen(command, stdout=subprocess.PIPE, shell=True, executable="/bin/bash")
            env_vars = {}
            for line in process.stdout:
                key, _, value = line.decode().partition("=")
                env_vars[key] = value.strip()
            process.communicate()
            return env_vars if process.returncode == 0 else None

        fail_time = 0
        while True:
            ros_env = get_ros_env()
            if ros_env:
                # 更新当前进程的环境变量
                os.environ.update(ros_env)
                os.environ['DISPLAY'] = ':0'  # 强制设置显示环境变量
                print("ROS environment initialized successfully.")
                return True
            else:
                fail_time += 1
                print(f"Time {fail_time}: Failed to run setup, retrying...")
                if fail_time >= 5:
                    return False

    def start_command(self, command):
        try:
            process = subprocess.Popen(
                command,
                shell=True,
                stdout=subprocess.DEVNULL,  # or save if you need logs
                stderr=subprocess.DEVNULL
            )
            print(f"{command}: Launched in background with PID {process.pid}")
            return True
        except Exception as e:
            print(f"Error launching command: {e}")
            return False

    def stop_mapping(self, stop_command):
        """停止仿真并打印失败时的输出信息"""
        # 启动子进程，捕获 stdout 和 stderr
        stop_process = subprocess.Popen(
            stop_command,
            shell=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )
        stdout, stderr = stop_process.communicate()  # 等待命令完成，获取输出

        if stop_process.returncode == 0 or stop_process.returncode == -15:
            print("Rviz 和 Gazebo 关闭成功")
            return True
        else:
            print("关闭 Rviz 和 Gazebo 失败")
            # 打印返回码
            print(f"Return code: {stop_process.returncode}")
            # 打印标准输出
            print("STDOUT:")
            print(stdout.decode().strip() or "(no stdout)")
            # 打印错误输出
            print("STDERR:")
            print(stderr.decode().strip() or "(no stderr)")
            return False

    def get_robot_position(self):
        """获取机器人当前位置和朝向"""
        try:
            process = subprocess.Popen(
                commands.GET_ROBOT_POSITION,
                shell=True,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE
            )
            stdout, stderr = process.communicate()
            
            if process.returncode == 0:
                # 解析ROS消息格式
                lines = stdout.decode().split('\n')
                position = {}
                orientation = {}
                for i, line in enumerate(lines):
                    if 'position:' in line:
                        # 提取x, y, z坐标
                        x = float(lines[i + 1].split(':')[1].strip())
                        y = float(lines[i + 2].split(':')[1].strip())
                        z = float(lines[i + 3].split(':')[1].strip())
                        position = {'x': x, 'y': y, 'z': z}
                    if 'orientation:' in line:
                        # 提取四元数x, y, z, w
                        ox = float(lines[i + 1].split(':')[1].strip())
                        oy = float(lines[i + 2].split(':')[1].strip())
                        oz = float(lines[i + 3].split(':')[1].strip())
                        # ow = float(lines[i + 4].split(':')[1].strip())
                        orientation = {'x': ox, 'y': oy, 'z': oz}
                result = {'position': position, 'orientation': orientation}
                # print('robot pose:', result)
                return result
            return None
        except Exception as e:
            print(f"Error getting robot position: {e}")
            return None

ros_client = ROSClient()
# ==== 统一接口处理器 ====

def ros_command_handler(request, action):
    """统一的 ROS 控制命令处理接口"""
    ros_ready = ensure_ros_ready()
    if ros_ready:
        return ros_ready

    data = get_json_data(request)
    if data is None:
        return safe_json_response(400, '无效的 JSON 格式')

    conf = command_map.get(action)
    if not conf:
        return safe_json_response(404, f'未知操作类型：{action}')

    if not data.get(conf['flag']):
        return safe_json_response(410, f"未收到 {conf['flag']} 控制指令")

    print(f"➡ 正在执行 ROS 指令: {conf['cmd']}")
    success = ros_client.start_command(conf['cmd'])
    if success:
        return safe_json_response(200, conf['msg_success'])
    else:
        return safe_json_response(500, conf['msg_fail'])


# ==== 通用辅助函数 ====

def get_json_data(request):
    try:
        if request.content_type == 'application/json':
            return json.loads(request.body)
        return request.POST
    except json.JSONDecodeError:
        return None

def safe_json_response(status, message, extra=None):
    res = {'status': status, 'message': message}
    if extra:
        res.update(extra)
    return JsonResponse(res)

def ensure_ros_ready():
    if not ros_client.init_ros_environment():
        return safe_json_response(500, 'ROS 环境初始化失败')
    return None


if __name__ == "__main__":
    client = ROSClient()
    success = client.init_ros_environment()
    print("Init success:", success)
    # 检查环境变量是否已经生效
    print("ROS_PACKAGE_PATH:", os.environ.get("ROS_PACKAGE_PATH"))
    print("DISPLAY:", os.environ.get("DISPLAY"))