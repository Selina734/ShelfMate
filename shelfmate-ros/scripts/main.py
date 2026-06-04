#!/usr/bin/env python
import rospy
from std_msgs import msg


pubs_subcommand = {} # sub-command publishers


# Resolve the whole command by levels.
def on_cmd(msg_cmd):
	# Resolve command as head + body
	cmd = msg_cmd.data.strip()
	cmds = cmd.split(' ', 1)
	(head, body) = cmds if len(cmds)>1 else (cmds[0], None)
	rospy.loginfo(f" (main) command: {head} {body}")

	# Execute command
	if head == 'quit':
		rospy.signal_shutdown('')

	# Dispatch subcommand
	elif body != None:
		pubs_subcommand[head].publish(msg.String(body))

	# Error: invalid command!
	else:
		pass


def main():
	rospy.init_node('main')

	# Declare topic interfaces
	rospy.Subscriber('cmd', msg.String, on_cmd)
	pubs_subcommand['mapping'] = rospy.Publisher('mapping/cmd', msg.String, queue_size=10)
	pubs_subcommand['pickup'] = rospy.Publisher('pickup/cmd', msg.String, queue_size=10)

	rospy.loginfo(f" (main) hello")
	rospy.spin()


if __name__ == '__main__': main()
