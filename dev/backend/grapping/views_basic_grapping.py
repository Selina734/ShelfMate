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


@csrf_exempt
@require_http_methods(["POST"])
def init_grapping(request):
    return ros_command_handler(request, 'init_grapping')


@csrf_exempt
@require_http_methods(["POST"])
def start_grapping(request):
    return ros_command_handler(request, 'start_grapping')


