# ROS仓库git工作流说明

请使用`git config --global pull.rebase true`！

![gitlab_workflow](imgs/gitlab_workflow.png)

## `dev`分支

- 同步远程工作：`git pull`
- 在`dev`分支上进行功能提交：`git commit -m "Feat ..."`

## `test`分支

- 同步远程工作：`git pull`
- 使用`git merge dev`获取待测功能
- 在`test`分支上进行测试提交：`git commit -m "Test ..."`

## 集成到`master`

`test`分支是最新的已测试的特性，因此将`master`Fast-Forward到`test`：

```bash
# 远程工作已同步
git checkout master
git merge test
git push
```
