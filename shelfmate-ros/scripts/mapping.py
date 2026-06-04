#!/usr/bin/env python
import rospy
from std_msgs import msg
from rstart import Launch
import subprocess as proc


home = None
sim = None
running_build = None
running_load = None


# Resolve mapping commands.
def on_cmd(msg_cmd):
	global running_build, running_load

	cmd = msg_cmd.data
	rospy.loginfo(f" (mapping) command: {cmd}")

	if cmd == 'run':
		if not running_build:
			running_build = Launch('map_build', '/slam_gmapping', sim)
	elif cmd == 'end':
		if running_build:
			running_build.terminate()
			running_build = None
	elif cmd == 'save':
		if running_build:
			proc.Popen('rosrun map_server map_saver __ns:=/', cwd=f'{home}/maps', shell=True)
	elif cmd == 'load':
		if not running_load:
			running_load = Launch('map_load', '/map_server', sim)
	elif cmd == 'unload':
		if running_load:
			running_load.terminate()
			running_load = None
	else:
		# Error: invalid command!
		pass


def main():
	rospy.init_node('mapping')
	global sim, home
	home = rospy.get_param('/shelfmate/home')
	sim  = rospy.get_param('/shelfmate/sim')

	# Declare topic interfaces
	rospy.Subscriber('~cmd', msg.String, on_cmd)

	rospy.loginfo(f" (mapping) hello")
	rospy.spin()
	
if __name__ == '__main__': main()
