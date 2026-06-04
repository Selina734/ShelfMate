from django.urls import path
from . import views_waypoint

urlpatterns = [
    # path('init_grapping', views_basic_grapping.init_grapping),
    path('add_waypoint', views_waypoint.add_waypoint_old),     # 添加航点
    path('add_waypoint_new', views_waypoint.add_waypoint_new),     # 添加航点
    path('save_waypoints', views_waypoint.save_waypoints), # 保存所有航点
    path('get_waypoints', views_waypoint.get_waypoints),   # 获取所有航点
    path('goto_waypoint', views_waypoint.goto_waypoint),   # 导航到指定航点
    path('stop_robot', views_waypoint.stop_robot),         # 停止机器人移动(not used now)
    
    path('import_waypoints', views_waypoint.import_waypoints), # 导入已有航点到内存
]
