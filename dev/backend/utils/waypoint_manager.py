import rospy
from nav_msgs.msg import Odometry
from geometry_msgs.msg import PoseStamped
import json
import os

class WaypointManager:
    def __init__(self):
        self.current_position = None
        self.waypoints = []
        self.waypoints_file = os.path.join(os.path.dirname(__file__), "waypoints.json")
        self.load_waypoints()
        
        # 初始化ROS节点
        rospy.init_node('waypoint_manager', anonymous=True)
        
        # 订阅里程计话题
        rospy.Subscriber('/odom', Odometry, self.odom_callback)
        
    def odom_callback(self, msg):
        """处理里程计消息"""
        self.current_position = {
            'x': msg.pose.pose.position.x,
            'y': msg.pose.pose.position.y,
            'z': msg.pose.pose.position.z,
            'orientation': {
                'x': msg.pose.pose.orientation.x,
                'y': msg.pose.pose.orientation.y,
                'z': msg.pose.pose.orientation.z,
                'w': msg.pose.pose.orientation.w
            }
        }
    
    def add_waypoint(self, name):
        """添加新的航点"""
        if self.current_position:
            waypoint = {
                'name': name,
                'position': self.current_position
            }
            self.waypoints.append(waypoint)
            self.save_waypoints()
            return True
        return False
    
    def get_waypoints(self):
        """获取所有航点"""
        return self.waypoints
    
    def save_waypoints(self):
        """保存航点到文件"""
        with open(self.waypoints_file, 'w') as f:
            json.dump(self.waypoints, f, indent=4)
    
    def load_waypoints(self):
        """从文件加载航点"""
        if os.path.exists(self.waypoints_file):
            with open(self.waypoints_file, 'r') as f:
                self.waypoints = json.load(f)