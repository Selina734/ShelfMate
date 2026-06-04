#####################################################################
# 阶段 0：公共参数
#####################################################################
ARG PY_VER=3.8                    # ros:noetic 默认 Python 3.8
ARG APP_PATH=/app

#####################################################################
# 阶段 1：后端构建（带 ROS 依赖）
#####################################################################
FROM ros:noetic AS backend-builder

ENV LANG=C.UTF-8 LC_ALL=C.UTF-8
ARG PY_VER
ARG APP_PATH

# 安装 ROS Python 依赖
RUN apt-get update && apt-get install -y --no-install-recommends \
        ros-noetic-actionlib \
        ros-noetic-rospy     \
        python3-pip          \
    && rm -rf /var/lib/apt/lists/*

WORKDIR ${APP_PATH}/backend

# 复制并安装纯 Python 依赖（requirements.txt 内 *不要* 写 actionlib/rospy）
COPY requirements.txt .
RUN pip3 install --no-cache-dir -r requirements.txt

# 复制后端源码
COPY . .

#####################################################################
# 阶段 2：运行时镜像（精简）
#####################################################################
FROM ros:noetic AS runtime

ARG PY_VER
ARG APP_PATH
WORKDIR ${APP_PATH}/backend

# 从 builder 复制 Python 依赖与代码
COPY --from=backend-builder /usr/local/lib/python${PY_VER}/dist-packages \
                            /usr/local/lib/python${PY_VER}/dist-packages
COPY --from=backend-builder /usr/local/bin /usr/local/bin
COPY --from=backend-builder ${APP_PATH}/backend ${APP_PATH}/backend

# 暴露端口 & 启动
EXPOSE 8000
CMD ["python3", "manage.py", "runserver", "0.0.0.0:8000"]
