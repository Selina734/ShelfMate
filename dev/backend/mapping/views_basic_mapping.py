import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from utils import commands
from utils.rosclients import (
    ROSClient,
    ros_client,
    ros_command_handler,
    get_json_data,
    safe_json_response,
    ensure_ros_ready,
)

import subprocess


# ==== 统一接口 ====

@csrf_exempt
@require_http_methods(["POST"])
def start_simulation(request):
    return ros_command_handler(request, 'start_simulation')

@csrf_exempt
@require_http_methods(["POST"])
def start_mapping(request):
    return ros_command_handler(request, 'start_mapping')

@csrf_exempt
@require_http_methods(["POST"])
def stop_simulation(request):
    return ros_command_handler(request, 'stop_simulation')

@csrf_exempt
@require_http_methods(["POST"])
def save_mapping(request):
    return ros_command_handler(request, 'save_mapping')

@csrf_exempt
@require_http_methods(["POST"])
def load_mapping(request):
    return ros_command_handler(request, 'load_mapping')

@csrf_exempt
@require_http_methods(["POST"])
def unload_mapping(request):
    return ros_command_handler(request, 'unload_mapping')


    
# ==== 仅用于停止并保存建图 ====

@csrf_exempt
@require_http_methods(["POST"])
def stop_and_save_mapping(request):
    """停止建图节点，保存地图，关闭 Rviz"""
    ros_ready = ensure_ros_ready()
    if ros_ready:
        return ros_ready

    data = get_json_data(request)
    if data is None:
        return safe_json_response(400, '无效的 JSON 格式')

    if not data.get('stop'):
        return safe_json_response(410, '未收到 stop 控制指令')

    # process_id = data.get('process_id')
    # ros_client.stop_ros_process(process_id)

    print("正在保存地图...")
    map_saved = ros_client.start_command(commands.SAVE_MAPPING)
    if not map_saved:
        return safe_json_response(402, '地图保存失败')

    print("正在关闭 Rviz...")
    rviz_closed = ros_client.stop_mapping(commands.KILL_RVIZ)

    if rviz_closed:
        return safe_json_response(200, '地图已保存，建图导向关闭')
    else:
        return safe_json_response(403, '地图已保存，但关闭 Rviz 失败', {'rviz': False})



