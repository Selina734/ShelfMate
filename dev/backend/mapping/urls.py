from django.urls import path
from . import views_basic_mapping

urlpatterns = [
    path('start_simulation', views_basic_mapping.start_simulation),     # 开始仿真
    path('stop_simulation', views_basic_mapping.stop_simulation),       # 停止仿真 关闭RVIZ

    path('start_mapping', views_basic_mapping.start_mapping),           # 开始建图
    path('save_mapping', views_basic_mapping.save_mapping),             # 保存建图 
    path('load_mapping', views_basic_mapping.load_mapping),             # 加载建图
    path('unload_mapping', views_basic_mapping.unload_mapping),         # 卸载建图
    path('stop_and_save_mapping', views_basic_mapping.stop_and_save_mapping),  # 停止RVIZ 并保存建图

]
