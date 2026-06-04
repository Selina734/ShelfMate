from . import paths

SETUP_ROS_ENVS = f"source {paths.setup_path} && echo 'ROS environment initialized'"

START_PREREQ = f"roslaunch shelfmate prereq.launch sim:={paths.SIM_MODE}"
START_RUN    = "roslaunch shelfmate run.launch"
START_SIM    = f"{START_PREREQ} & sleep 2 && {START_RUN}"

START_BASIC_MAPPING = "rostopic pub -1 /sm/mapping/cmd std_msgs/String \"{data: 'run'}\""
SAVE_MAPPING        = "rostopic pub -1 /sm/mapping/cmd std_msgs/String \"{data: 'save'}\""
KILL_BASIC_MAPPING_NODE = f"rosnode kill /sm/mapping"
KILL_RVIZ               = "rostopic pub -1 /sm/mapping/cmd std_msgs/String \"{data: 'end'}\""
QUIT_ALL                = "rostopic pub -1 /sm/cmd std_msgs/String \"{data: 'quit'}\""
LOAD_MAP                = "rostopic pub -1 /sm/mapping/cmd std_msgs/String \"{data: 'load'}\""
UNLOAD_MAP              = "rostopic pub -1 /sm/mapping/cmd std_msgs/String \"{data: 'unload'}\""

INIT_GRAPPING           = f"{LOAD_MAP}"
START_GRAPPING          = "rostopic pub -1 /sm/pickup/cmd std_msgs/String \"{data: 'run'}\""

GET_ROBOT_POSITION = "rostopic echo -n1 /odom"
ADD_WAYPOINT = "rostopic pub -1 /waypoint_manager/add std_msgs/String"
GET_WAYPOINTS = "rostopic echo -n1 /waypoint_manager/list"

NAVIGATE_TO_WAYPOINT = 'rostopic pub -1 /sm/nav/cmd std_msgs/String "{{data: \'wp {name}\'}}"'
ROS_ADD_WAYPOINT = 'rostopic pub -1 /sm/nav/cmd std_msgs/String "{{data: \'add {name}\'}}"'

command_map = {
    'start_simulation': {
        'flag': 'start',
        'cmd': START_SIM,
        'msg_success': '仿真启动成功',
        'msg_fail':    '仿真启动失败'
    },
    'start_mapping': {
        'flag': 'run',
        'cmd': START_BASIC_MAPPING,
        'msg_success': '建图命令发送成功',
        'msg_fail':    '建图命令发送失败'
    },
    'stop_simulation': {
        'flag': 'quit',
        'cmd': QUIT_ALL,
        'msg_success': '已成功发送 quit 指令，仿真终止中',
        'msg_fail':    '发送 quit 指令失败'
    },
    'save_mapping': {
        'flag': 'save',
        'cmd': SAVE_MAPPING,
        'msg_success': '地图保存命令发送成功',
        'msg_fail':    '地图保存命令发送失败'
    },
    'load_mapping': {
        'flag': 'load',
        'cmd': LOAD_MAP,
        'msg_success': '地图加载命令发送成功',
        'msg_fail':    '地图加载命令发送失败'
    },
    'unload_mapping': {
        'flag': 'unload',
        'cmd': UNLOAD_MAP,
        'msg_success': '地图卸载命令发送成功',
        'msg_fail':    '地图卸载命令发送失败'
    },
    'init_grapping': {
        'flag': 'init',
        'cmd': INIT_GRAPPING,
        'msg_success': '抓取初始化成功',
        'msg_fail':    '抓取初始化失败'
    },
    'start_grapping': {
        'flag': 'run',
        'cmd': START_GRAPPING,
        'msg_success': '抓取启动成功',
        'msg_fail':    '抓取启动失败'
    }
}
