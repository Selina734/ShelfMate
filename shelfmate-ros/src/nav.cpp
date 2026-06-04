#include <cstdlib>
#include <ros/ros.h>
#include "std_msgs/String.h"
#include "geometry_msgs/Point.h"

#include <iostream>
#include <string>
#include <signal.h>
#include <filesystem>

#include <tf/transform_listener.h>
#include <tf/transform_datatypes.h>

#include <actionlib/client/simple_action_client.h>
#include <move_base_msgs/MoveBaseAction.h>
#include <unistd.h>
using MoveBaseClient = actionlib::SimpleActionClient<move_base_msgs::MoveBaseAction>;

#include <waterplus_map_tools/Waypoint.h>
#include <waterplus_map_tools/SaveWaypoints.h>
#include <waterplus_map_tools/GetWaypointByName.h>


static std::string waypoint_file;

static ros::ServiceClient cliGetWPName;
static ros::ServiceClient cliSaveWaypoints;
static ros::Subscriber subCmd;
static ros::Publisher pubStatus;
static ros::Publisher pubAddWaypoint;

/* NOTE: This method is synchronous! */
bool move_to_waypoint(const char* waypoint) {
	ROS_INFO(" (nav) command: wp %s", waypoint);

	static waterplus_map_tools::GetWaypointByName srv;
	srv.request.name = waypoint;

	if (cliGetWPName.call(srv)) {
		std::string name = srv.response.name;
		float x = srv.response.pose.position.x;
		float y = srv.response.pose.position.y;
		ROS_INFO(" (nav) waypoint: name = %s (%.2f,%.2f)", name.c_str(),x,y);
	} else {
		ROS_ERROR(" (nav) failed to call service get_waypoint_name");
	}

	MoveBaseClient ac("/move_base", true);
	while(ros::ok() && !ac.waitForServer(ros::Duration(5.0)))
	{
		ROS_INFO(" (nav) waiting for move_base action server to come up");
	}

	move_base_msgs::MoveBaseGoal goal;
	goal.target_pose.header.frame_id = "map";
	goal.target_pose.header.stamp = ros::Time::now();
	goal.target_pose.pose = srv.response.pose;

	ac.sendGoal(goal);
	ac.waitForResult();
	if(ac.getState() == actionlib::SimpleClientGoalState::SUCCEEDED)
	{
		ROS_INFO(" (nav) arrived!");
		return true;
	}

	return false;
}

static waterplus_map_tools::SaveWaypoints srv_save_waypoints;
static void save_waypoints() {
	if (cliSaveWaypoints.call(srv_save_waypoints))
	{
		ROS_INFO(" (nav) saving done!");
	}
}

void create_waypoint(const char* waypoint) {
	static tf::TransformListener listener;
	static tf::StampedTransform trans;

	int cnt = 0;
	retry:
	try {
		listener.lookupTransform("map", "base_footprint", ros::Time(0), trans);
	} catch (tf::TransformException e) {
		cnt++;
		if (ros::ok() && cnt < 10) {
			ros::Duration(0.1).sleep();
			goto retry;
		} else {
			ROS_ERROR(" (nav) error while creating waypoint \"%s\": %s",
				waypoint, e.what());
		}
	}

    waterplus_map_tools::Waypoint waypoint_msg;
    tf::poseTFToMsg(trans, waypoint_msg.pose);
    std::string name {waypoint};
    waypoint_msg.name = name;

    pubAddWaypoint.publish(waypoint_msg);
	ros::Duration(0.5).sleep(); // ensure the waypoint has been created
	save_waypoints();
    ROS_INFO(" (nav) successfully created waypoint \"%s\"", waypoint);
}

void process(const std_msgs::String::ConstPtr& msg) {
	static std_msgs::String s;
	const std::string &cmd = msg->data;
	if (cmd.find("wp") == 0) {
		bool succeeded = move_to_waypoint(&(cmd.c_str()[cmd.find_last_of(' ') + 1]));
		if (succeeded) {
			s.data = "success";
		} else {
			s.data = "failed";
		}
		pubStatus.publish(s);
	}

	else if (cmd.find("add") == 0) {
		create_waypoint(&(cmd.c_str()[cmd.find_last_of(' ') + 1]));
	}
}

void on_shutdown(int sig) {
	// Save waypoints.
	ROS_INFO(" (nav) saving waypoints before exiting ...");
	save_waypoints();
	ros::shutdown();
}

int main(int argc, char** argv)
{
	ros::init(argc, argv, "nav");
	ros::NodeHandle nh("~");
	signal(SIGINT, on_shutdown);

	nh.getParam("waypoint_file", waypoint_file);
	ros::param::set("/wpmgr/load", waypoint_file);

	subCmd = nh.subscribe("cmd", 1, process);
	cliGetWPName = nh.serviceClient<waterplus_map_tools::GetWaypointByName>("/waterplus/get_waypoint_name");
	cliSaveWaypoints = nh.serviceClient<waterplus_map_tools::SaveWaypoints>("/waterplus/save_waypoints");
	pubStatus = nh.advertise<std_msgs::String>("status", 10);
	pubAddWaypoint = nh.advertise<waterplus_map_tools::Waypoint>("/waterplus/add_waypoint", 10);
	srv_save_waypoints.request.filename = waypoint_file;

	ROS_INFO(" (nav) hello");
	ros::spin();

	return 0;
}
