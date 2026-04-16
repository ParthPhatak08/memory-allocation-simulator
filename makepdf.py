import os
from fpdf import FPDF


html_text = """
<h1>Memory Allocation Simulator - Presentation Script</h1>
<p>This script is designed to help you present your OS Project. It includes what to say and what to do on the screen.</p>
<hr>

<h2>Step 1: Introduction</h2>
<p><b>[Action]</b></p>
<ul>
    <li>Open your terminal and start the server: <code>python backend/main.py</code>.</li>
    <li>Open browser to <code>http://127.0.0.1:8000</code>.</li>
</ul>
<p><b>🗣️ What to say:</b></p>
<p>"Hello everyone! Today, I will be presenting my Operating Systems project: a <b>3D Memory Allocation Simulator</b>. This project visualizes how the operating system's memory manager assigns memory chunks to competing processes."</p>

<h2>Step 2: Explaining the UI & Setup</h2>
<p><b>[Action]</b></p>
<ul>
    <li>Point to the Configuration panel and Memory Blocks inputs.</li>
    <li>Add Memory Blocks: 100, 500, 200, 300, 600.</li>
    <li>Add Processes: 212, 417, 112, 426.</li>
</ul>
<p><b>🗣️ What to say:</b></p>
<p>"On the left, we have our configuration panel. I'll add memory blocks representing available free chunks in RAM, and incoming processes that require memory. Our goal is to fit these efficiently."</p>

<h2>Step 3: Demonstrating First Fit</h2>
<p><b>[Action]</b></p>
<ul>
    <li>Select <b>First Fit</b> and click <b>Run Simulation</b>.</li>
</ul>
<p><b>🗣️ What to say:</b></p>
<p>"First Fit allocates the first hole that is big enough. Notice the 3D Visualization Arena and the live Metrics Dashboard calculating Total Memory, Used Memory, and Fragmentation."</p>

<h2>Step 4: Discussing Fragmentation</h2>
<p><b>[Action]</b></p>
<ul>
    <li>Point out any block with empty space left.</li>
</ul>
<p><b>🗣️ What to say:</b></p>
<p>"Notice how First Fit often leaves awkwardly sized free spaces. The process grabbed the first slot regardless of wasted space."</p>

<h2>Step 5: Demonstrating Best Fit</h2>
<p><b>[Action]</b></p>
<ul>
    <li>Select <b>Best Fit</b> and click <b>Run Simulation</b>.</li>
</ul>
<p><b>🗣️ What to say:</b></p>
<p>"Best Fit searches the entire list for the smallest hole that is big enough. The blocks fit more snugly, preserving largest free blocks for later."</p>

<h2>Step 6: Demonstrating Worst Fit & Next Fit</h2>
<p><b>[Action]</b></p>
<ul>
    <li>Run <b>Worst Fit</b>, then run <b>Next Fit</b>.</li>
</ul>
<p><b>🗣️ What to say:</b></p>
<p>"Worst Fit purposely targets the largest block to leave decently sized leftover chunks. Next Fit optimizes First Fit by remembering where it left off."</p>

<h2>Step 7: The Grand Finale - Compare All (Showdown)</h2>
<p><b>[Action]</b></p>
<ul>
    <li>Select <b>Compare All (Showdown)</b> and hit <b>Run</b>.</li>
</ul>
<p><b>🗣️ What to say:</b></p>
<p>"To truly analyze these, I built a Showdown feature. It processes the inputs through every algorithm simultaneously so we can visually compare them side-by-side."</p>

<h2>Step 8: Architecture & Conclusion</h2>
<p><b>[Action]</b></p>
<ul>
    <li>Conclude by turning to the audience.</li>
</ul>
<p><b>🗣️ What to say:</b></p>
<p>"This project bridges Python backend algorithm calculations with a dynamic frontend 3D visualization. Thank you for watching!"</p>
"""

pdf = FPDF()
pdf.add_page()
pdf.set_font("Helvetica", size=12)

import re

# Since write_html can be strict in fpdf2 or fallback on emojis
# The easiest way is to use pdf.write_html
# Also removing emojis which might break fpdf text encoders
html_text = html_text.replace("🗣️", "[Speak]")
html_text = html_text.replace("🏆", "")

try:
    pdf.write_html(html_text)
    pdf.output("demo_script.pdf")
    print("PDF generated successfully.")
except Exception as e:
    print(f"Failed to write html: {e}")
