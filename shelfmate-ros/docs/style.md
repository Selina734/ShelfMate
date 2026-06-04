# ROS代码仓库风格守则

[toc]

## VCS(git)

1. 提交信息(commit message)

大写开头，祈使语气，无需句点。第一个动词遵循一般惯例如下：

|单词|语义|
|---|---|
|Init|全新模块（从无到有）|
|Feat|新功能特性|
|Modify/Mod|功能性修改|
|Perf|性能优化|
|Refactor|（非功能性）代码或架构层面的重构|

## roscpp

## rospy

1. 命名

|类别|规则|示例|
|---|---|---|
|函数、函数参数、变量|小写，下划线分割|`msg_cmd`|

2. 利用补全提示的命名

命名采取主体后接范围逐步缩小的定语的形式（有利于利用代码补全），如：

```python
publisher_command
# instead of:
command_publisher
```

## 注释和一般格式

1. 注释

|类别|规则|示例|
|---|---|---|
|标题式|祈使语气，首字母大写，无需句点。|`# Resolve command`|
|补充式|表意为主，全小写，无需句点。|`subscriber of main commands`|
|块注释|标题注释，可以使用句点，后接详细描述，空行分段，最后紧跟被注释对象（函数等）。|格式见下|

> 块注释示例

```python
##### Process commands.
# Intro to shelfmate command system.
#
# Shelfmate receive commands in topic "cmd". Commands are designed
# to be interpreted in levels.
def process(msg_cmd):
	pass
```

2. 其他格式

- 函数间请空两行。
