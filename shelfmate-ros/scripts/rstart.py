import subprocess

class Launch:

	def __init__(self, launch_file, repres_node, sim=None):
		self.repres_node = repres_node
		self.process = subprocess.Popen(
			' '.join(['roslaunch', 'shelfmate', launch_file + '.launch',
			'__ns:=/',
			'sim:='+str(sim).lower() if sim else '']), shell=True)

	def terminate(self):
		subprocess.Popen(['rosnode', 'kill', self.repres_node]).wait()
		self.process.terminate()
