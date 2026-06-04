from django.urls import path
from . import views

urlpatterns = [
    path('recognize-command', views.recognize_command, name='recognize_command'),
    path('recognize-speech', views.recognize_speech, name='recognize_speech')
] 