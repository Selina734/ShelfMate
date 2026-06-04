import json
import os
import xml.etree.ElementTree as ET
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from utils.rosclients import (
    ros_client,
    get_json_data,
    safe_json_response,
    ensure_ros_ready,
)
from utils import paths, commands
import subprocess

# 存储航点的列表
waypoints = []

@csrf_exempt
@require_http_methods(["POST"])
def add_waypoint_old(request):
    """添加新的航点"""
    ros_ready = ensure_ros_ready()
    if ros_ready:
        return ros_ready

    data = get_json_data(request)
    if data is None:
        return safe_json_response(400, '无效的 JSON 格式')

    # 获取机器人当前位置
    pose = ros_client.get_robot_position()
    if not pose:
        return safe_json_response(500, '无法获取机器人位置')

    # 判断前端是否传递了非空name
    name = data.get('name')
    if name and str(name).strip():
        waypoint_name = str(name).strip()
    else:
        waypoint_name = f'waypoint_{len(waypoints) + 1}'

    # 只与内存waypoints列表做重名校验
    existing_names = set(wp['name'] for wp in waypoints)
    if waypoint_name in existing_names:
        return safe_json_response(400, f'航点名 "{waypoint_name}" 已存在，请更换名称')

    # 创建新的航点，分离 position 和 orientation
    waypoint = {
        'name': waypoint_name,
        'position': pose['position'],
        'orientation': pose['orientation']
    }
    
    waypoints.append(waypoint)
    return safe_json_response(200, '航点添加成功', {'waypoint': waypoint})

def waypoints_to_xml(waypoints):
    root = ET.Element('Waterplus')
    for wp in waypoints:
        wpt_elem = ET.SubElement(root, 'Waypoint')
        ET.SubElement(wpt_elem, 'Name').text = str(wp['name'])
        pos = wp['position']
        ori = wp['orientation']
        ET.SubElement(wpt_elem, 'Pos_x').text = str(pos.get('x', 0))
        ET.SubElement(wpt_elem, 'Pos_y').text = str(pos.get('y', 0))
        ET.SubElement(wpt_elem, 'Pos_z').text = str(pos.get('z', 0))
        ET.SubElement(wpt_elem, 'Ori_x').text = str(ori.get('x', 0))
        ET.SubElement(wpt_elem, 'Ori_y').text = str(ori.get('y', 0))
        ET.SubElement(wpt_elem, 'Ori_z').text = str(ori.get('z', 0))
        ET.SubElement(wpt_elem, 'Ori_w').text = str(ori.get('w', 0))
    return ET.ElementTree(root)

@csrf_exempt
@require_http_methods(["POST"])
def save_waypoints(request):
    """保存所有航点到XML文件"""
    ros_ready = ensure_ros_ready()
    if ros_ready:
        return ros_ready

    data = get_json_data(request)
    if data is None:
        return safe_json_response(400, '无效的 JSON 格式')

    if not data.get('save'):
        return safe_json_response(400, '未收到保存指令')

    try:
        # os.makedirs('waypoints', exist_ok=True)
        file_path = paths.waypoints_path
        tree = waypoints_to_xml(waypoints)
        tree.write(file_path, encoding='utf-8', xml_declaration=True)
        return safe_json_response(200, '航点XML保存成功')
    except Exception as e:
        return safe_json_response(500, f'保存航点XML失败: {str(e)}')

def parse_waypoints_xml(xml_path):
    import xml.etree.ElementTree as ET
    waypoints = []
    try:
        tree = ET.parse(xml_path)
        root = tree.getroot()
        for wpt_elem in root.findall('Waypoint'):
            name = wpt_elem.find('Name').text if wpt_elem.find('Name') is not None else ''
            pos_x = float(wpt_elem.find('Pos_x').text) if wpt_elem.find('Pos_x') is not None else 0.0
            pos_y = float(wpt_elem.find('Pos_y').text) if wpt_elem.find('Pos_y') is not None else 0.0
            pos_z = float(wpt_elem.find('Pos_z').text) if wpt_elem.find('Pos_z') is not None else 0.0
            ori_x = float(wpt_elem.find('Ori_x').text) if wpt_elem.find('Ori_x') is not None else 0.0
            ori_y = float(wpt_elem.find('Ori_y').text) if wpt_elem.find('Ori_y') is not None else 0.0
            ori_z = float(wpt_elem.find('Ori_z').text) if wpt_elem.find('Ori_z') is not None else 0.0
            ori_w = float(wpt_elem.find('Ori_w').text) if wpt_elem.find('Ori_w') is not None else 0.0
            waypoint = {
                'name': name,
                'position': {'x': pos_x, 'y': pos_y, 'z': pos_z},
                'orientation': {'x': ori_x, 'y': ori_y, 'z': ori_z, 'w': ori_w}
            }
            waypoints.append(waypoint)
    except Exception as e:
        print(f"Error parsing waypoints.xml: {e}")
    return waypoints

@csrf_exempt
@require_http_methods(["GET"])
def get_waypoints(request):
    """从XML文件读取航点并返回JSON"""
    xml_path = paths.waypoints_path
    waypoints = parse_waypoints_xml(xml_path)
    return safe_json_response(200, '从XML获取航点成功', {'waypoints': waypoints})

@csrf_exempt
@require_http_methods(["POST"])
def goto_waypoint(request):
    """前端发送航点名，检查存在性并导航到该点"""
    data = get_json_data(request)
    if data is None or 'name' not in data:
        return safe_json_response(400, '缺少航点名')
    wp_name = data['name']
    # 检查航点文件是否存在
    xml_path = paths.waypoints_path
    if not os.path.exists(xml_path):
        return safe_json_response(404, f'航点文件 {xml_path} 不存在')
    waypoints = parse_waypoints_xml(xml_path)
    found = any(wp['name'] == wp_name for wp in waypoints)
    if not found:
        return safe_json_response(404, f'航点 {wp_name} 不存在')
    # 发布ROS指令
    try:
        print(f"navigating to {wp_name}")
        cmd = commands.NAVIGATE_TO_WAYPOINT.format(name=wp_name)
        subprocess.run(cmd, shell=True, check=True)
        return safe_json_response(200, f'已发送导航到 {wp_name} 的指令')
    except Exception as e:
        return safe_json_response(500, f'导航指令发送失败: {str(e)}')

@csrf_exempt
@require_http_methods(["POST"])
def stop_robot(request):
    """停止机器人移动"""
    try:
        cmd = 'rostopic pub -1 /sm/nav/cmd std_msgs/String "data: \'stop\'"'
        subprocess.run(cmd, shell=True, check=True)
        return safe_json_response(200, '已发送停止指令')
    except Exception as e:
        return safe_json_response(500, f'停止指令发送失败: {str(e)}')

@csrf_exempt
@require_http_methods(["POST"])
def import_waypoints(request):
    """导入已有的航点XML文件到内存waypoints列表"""
    from utils import paths
    xml_path = paths.waypoints_path
    if not os.path.exists(xml_path):
        return safe_json_response(404, f'航点文件 {xml_path} 不存在')
    xml_wps = parse_waypoints_xml(xml_path)
    waypoints.clear()
    waypoints.extend(xml_wps)
    return safe_json_response(200, f'已导入 {len(xml_wps)} 个航点', {'waypoints': waypoints})

@csrf_exempt
@require_http_methods(["POST"])
def add_waypoint_new(request):
    """前端发送航点名，检查存在性并添加为新航点"""
    data = get_json_data(request)
    if data is None or 'name' not in data:
        return safe_json_response(400, '缺少航点名')
    wp_name = data['name']
    
    # 发布ROS指令
    try:
        print(f"Adding waypoint {wp_name}")
        cmd = commands.ROS_ADD_WAYPOINT.format(name=wp_name)
        subprocess.run(cmd, shell=True, check=True)
        return safe_json_response(200, f'已发送添加 {wp_name} 为新航点的指令')
    except Exception as e:
        return safe_json_response(500, f'添加航点指令发送失败: {str(e)}')


