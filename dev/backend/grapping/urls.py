from django.urls import path
from . import views_basic_grapping

urlpatterns = [
    path('init_grapping', views_basic_grapping.init_grapping),
    path('start_grapping', views_basic_grapping.start_grapping)

]
