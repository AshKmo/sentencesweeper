# conftest.py
# this file is based on conftest.py from the Week 10 workshop demos
# https://swinburne.instructure.com/courses/77371/pages/week-10?module_item_id=5825498

import os
import sys

# Let the tests import the demo files from the folder above.
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
