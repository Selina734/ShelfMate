from os import access, stat
import subprocess
import rospy
import std_msgs, actionlib_msgs.msg


""" State machine definition """
from enum import Enum
class State(Enum):
	EXCEPT = -1
	IDLE = 0
	GOTO = 1
	EVAL = 2
	GRAB = 3
	RET  = 4
	DROP  = 5
state = State.IDLE

def behavior_level():
	if (state == State.IDLE):
		pass
	elif (state == State.GOTO):
		pass
	elif (state == State.GRAB):
		pass
	elif (state == State.RET):
		pass
	elif (state == State.DROP):
		pass

def behavior_edge(org, to):
	if (to == State.IDLE):
		pass
	elif (to == State.GOTO):
		pub_nav_cmd.publish(std_msgs.msg.String('wp table'))
	elif (to == State.GRAB):
		pub_grab_cmd.publish(std_msgs.msg.String('grab start'))
	elif (to == State.RET):
		pub_nav_cmd.publish(std_msgs.msg.String('wp person'))
	elif (to == State.DROP):
		pub_wpb_behaviors.publish(std_msgs.msg.String('pass start'))
	elif (to == State.EXCEPT):
		# todo exception handling
		rospy.loginfo(f" (pickup) error: {err_type}")
		if org == State.GOTO or org == State.RET:
			pub_move_base_cancel.publish(actionlib_msgs.msg.GoalID())
		elif org == State.GRAB:
			pub_grab_cmd.publish(std_msgs.msg.String('grab stop'))
		elif org == State.DROP:
			pub_wpb_behaviors.publish(std_msgs.msg.String('pass stop'))
		transit(to=State.IDLE)

def transit(fr=None, to=None):
	global state
	if not to: return
	if fr == None or fr == state:
		rospy.loginfo(f" (pickup) transit: {state.name.lower()} -> {to.name.lower()}")
		origin = state
		state = to
		behavior_edge(origin, to)

def error(msg: str):
	global err_type
	err_type = msg
	transit(to=State.EXCEPT)


""" Subscriber callbacks """
def on_nav_status(msg_status):
	status = msg_status.data.strip()
	if status == 'success':
		transit(State.GOTO, State.GRAB)
		transit(State.RET,  State.DROP)
	else:
		error(status)

def on_grab_result(msg_status):
	status = msg_status.data.strip()
	if status == 'done':
		transit(State.GRAB, State.RET)

def on_pass_result(msg_status):
	status = msg_status.data.strip()
	if status == 'done':
		transit(State.DROP, State.IDLE)

""" Command processor
- called when topic `~cmd` triggered;
- execute state transition on cmd;
- execute on-triggered actions.
"""
def on_cmd(msg_cmd):
	cmd = msg_cmd.data.strip()
	rospy.loginfo(f" (pickup) command: {cmd}")

	if cmd == 'run':
		transit(State.IDLE, State.GOTO)
	elif cmd == 'end':
		error("user terminated")


def main():
	global pub_nav_cmd, pub_grab_cmd, pub_wpb_behaviors, pub_move_base_cancel 

	rospy.init_node('pickup')

	rospy.Subscriber('~cmd', std_msgs.msg.String, on_cmd)
	pub_nav_cmd = rospy.Publisher('nav/cmd', std_msgs.msg.String, queue_size=10)
	rospy.Subscriber('nav/status', std_msgs.msg.String, on_nav_status)
	pub_grab_cmd = rospy.Publisher('grab_server/cmd', std_msgs.msg.String, queue_size=10)
	rospy.Subscriber('grab_server/status', std_msgs.msg.String, on_grab_result)
	pub_wpb_behaviors = rospy.Publisher('/wpb_home/behaviors', std_msgs.msg.String, queue_size=10)
	rospy.Subscriber('/wpb_home/pass_result', std_msgs.msg.String, on_pass_result)
	pub_move_base_cancel = rospy.Publisher('/move_base/cancel', actionlib_msgs.msg.GoalID, queue_size=10)

	rospy.loginfo(" (pickup) hello")

	while not rospy.is_shutdown():
		behavior_level()
		
	rospy.spin()


if __name__ == '__main__':
	main()
