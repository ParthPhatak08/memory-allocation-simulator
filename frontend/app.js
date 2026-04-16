document.addEventListener('DOMContentLoaded', () => {
    // ============================================================
    // 🔧 DEPLOYMENT CONFIG — update this URL after deploying backend
    // ============================================================
    const API_BASE = 'https://YOUR-APP-NAME.onrender.com'; // ← replace after Render deploy

    // Initial State
    let blocks = [100, 500, 200, 300, 600];
    let processes = [212, 417, 112, 426];

    const blocksContainer = document.getElementById('blocks-container');
    const processesContainer = document.getElementById('processes-container');
    const addBlockBtn = document.getElementById('add-block-btn');
    const addProcessBtn = document.getElementById('add-process-btn');
    const simulateBtn = document.getElementById('simulate-btn');
    const arena = document.getElementById('visualization-arena');

    // Rendering Input Lists
    function renderInputs(container, dataArr, listType) {
        container.innerHTML = '';
        dataArr.forEach((value, index) => {
            const row = document.createElement('div');
            row.className = 'input-row';

            const input = document.createElement('input');
            input.type = 'number';
            input.value = value;
            input.min = '1';
            input.addEventListener('change', (e) => {
                dataArr[index] = parseInt(e.target.value) || 0;
            });

            const delBtn = document.createElement('button');
            delBtn.className = 'btn btn-icon';
            delBtn.innerHTML = '×';
            delBtn.onclick = () => {
                dataArr.splice(index, 1);
                renderInputs(container, dataArr, listType);
            };

            row.appendChild(input);
            row.appendChild(delBtn);
            container.appendChild(row);
        });
    }

    // Initialize Inputs
    renderInputs(blocksContainer, blocks, 'block');
    renderInputs(processesContainer, processes, 'process');

    addBlockBtn.addEventListener('click', () => {
        blocks.push(100);
        renderInputs(blocksContainer, blocks, 'block');
    });

    addProcessBtn.addEventListener('click', () => {
        processes.push(100);
        renderInputs(processesContainer, processes, 'process');
    });

    // Run Simulation
    simulateBtn.addEventListener('click', async () => {
        const algorithm = document.getElementById('algorithm').value;

        // Ensure no empty arrays
        if (blocks.length === 0 || processes.length === 0) {
            alert('Please add at least one block and one process.');
            return;
        }

        try {
            simulateBtn.textContent = 'Simulating...';
            simulateBtn.disabled = true;

            const response = await fetch(`${API_BASE}/api/allocate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ algorithm, blocks, processes })
            });

            const result = await response.json();
            renderVisualization(result);

        } catch (error) {
            console.error(error);
            alert(`Simulation Error: ${error.message}`);
        } finally {
            simulateBtn.textContent = 'Run Simulation';
            simulateBtn.disabled = false;
        }
    });

    // Render Results
    function renderVisualization(data) {
        arena.innerHTML = ''; // clear

        if (data.algorithm === 'compare-all') {
            document.getElementById('metrics-panel').style.display = 'none';
            arena.innerHTML = '<div class="compare-grid"></div>';
            const grid = arena.querySelector('.compare-grid');
            
            Object.entries(data.comparisons).forEach(([algoName, algoData]) => {
                const subArena = document.createElement('div');
                subArena.className = 'sub-arena glass-panel';
                subArena.innerHTML = `<h3 class="compare-title">${algoName}</h3><div class="sub-arena-content"></div>`;
                grid.appendChild(subArena);
                
                renderSingleArena({
                    original_blocks: data.original_blocks,
                    processes: data.processes,
                    allocation: algoData.allocation,
                    remaining_blocks: algoData.remaining_blocks
                }, subArena.querySelector('.sub-arena-content'), true);
            });
        } else {
            renderSingleArena(data, arena, false);
        }
    }

    function renderSingleArena(data, targetNode, isCompareMode) {
        targetNode.innerHTML = '';

        let totalMem = 0;
        let usedMem = 0;

        // Find max block size for scaling widths properly
        const maxBlockSize = Math.max(...data.original_blocks, 1);

        data.original_blocks.forEach((origSize, bIndex) => {
            const blockWrap = document.createElement('div');
            blockWrap.className = 'memory-row';
            blockWrap.style.animationDelay = `${bIndex * 0.1}s`;

            // Which processes are inside this block?
            const allocatedProcesses = [];
            data.allocation.forEach((blockIndexed, pIndex) => {
                if (blockIndexed === bIndex) {
                    allocatedProcesses.push({
                        idx: pIndex + 1,
                        size: data.processes[pIndex]
                    });
                }
            });

            // Calculate used space
            let usedSpace = allocatedProcesses.reduce((acc, p) => acc + p.size, 0);
            let freeSpace = origSize - usedSpace;

            const header = document.createElement('div');
            header.className = 'memory-row-header';
            header.innerHTML = `<span>Block ${bIndex + 1} (${origSize} KB)</span>`;

            const barContainer = document.createElement('div');
            barContainer.className = 'memory-block-container';
            // Scale bar relative to max block size
            barContainer.style.width = `${(origSize / maxBlockSize) * 100}%`;

            // Function to create a 3D chunk
            const create3DChunk = (widthStr, className, innerHTMLTop) => {
                const chunk = document.createElement('div');
                chunk.className = `chunk-3d ${className}`;
                chunk.style.width = widthStr;
                
                ['top', 'front', 'back', 'right', 'left'].forEach(face => {
                    const div = document.createElement('div');
                    div.className = face;
                    if (face === 'top') div.innerHTML = innerHTMLTop;
                    chunk.appendChild(div);
                });
                
                return chunk;
            };

            // Add allocated chunks
            allocatedProcesses.forEach(p => {
                const widthPercent = (p.size / origSize) * 100;
                
                // Color Code processes based on their index
                const hue = (p.idx * 137.5) % 360;
                const processColor = `hsl(${hue}, 70%, 45%)`;
                const topColor = `hsl(${hue}, 75%, 55%)`;

                const chunk = create3DChunk(`0%`, 'allocated-chunk', `P${p.idx}<br>${p.size}K`);
                
                // Override CSS background with unique process color
                const topFace = chunk.querySelector('.top');
                const frontFace = chunk.querySelector('.front');
                if (topFace && frontFace) {
                    topFace.style.background = topColor;
                    frontFace.style.background = processColor;
                }
                
                // Step-by-Step animation delay
                setTimeout(() => {
                    chunk.style.width = `${widthPercent}%`;
                }, p.idx * 1000); // 1-second interval per process


                totalMem += origSize; // Total capacity of allocated parts, actually totalmem is whole block
                usedMem += p.size;
                barContainer.appendChild(chunk);
            });

            // Add free chunk
            if (freeSpace > 0) {
                const freePercent = (freeSpace / origSize) * 100;
                const freeChunk = create3DChunk(`0%`, 'free-chunk', `<span style="font-size: 0.75rem; color: #94a3b8;">${freeSpace}K Free</span>`);
                
                // Add free chunks after all processes have animated
                const maxDelay = (data.processes.length + 1) * 1000;
                setTimeout(() => {
                    freeChunk.style.width = `${freePercent}%`;
                }, maxDelay);

                barContainer.appendChild(freeChunk);
            }

            // Only add block if it was processed. Actually we need total block sum:
            if (allocatedProcesses.length === 0) {
               totalMem += origSize; // Entire block free
            } else if (freeSpace > 0) {
               totalMem += freeSpace; // Add the unallocated part to total capacity
            }

            blockWrap.appendChild(header);
            blockWrap.appendChild(barContainer);
            targetNode.appendChild(blockWrap);
        });

        // Check for unallocated processes
        const unallocated = [];
        data.allocation.forEach((bIndex, pIndex) => {
            if (bIndex === -1) {
                unallocated.push(`P${pIndex + 1} (${data.processes[pIndex]} KB)`);
            }
        });

        if (unallocated.length > 0) {
            const alertDiv = document.createElement('div');
            alertDiv.className = 'unallocated-alert';
            alertDiv.innerHTML = `<strong>⚠️ Unallocated Processes:</strong> ${unallocated.join(', ')}`;
            targetNode.appendChild(alertDiv);
        }

        // Show and update metrics dashboard (Only if not in compare mode)
        totalMem = data.original_blocks.reduce((a, b) => a + b, 0); // Override totalMem to sum of all blocks
        if (!isCompareMode) {
            document.getElementById('metrics-panel').style.display = 'grid';
            document.getElementById('metric-total').textContent = `${totalMem} KB`;
            document.getElementById('metric-used').textContent = `${usedMem} KB`;
            document.getElementById('metric-free').textContent = `${totalMem - usedMem} KB`;
            document.getElementById('metric-utilization').textContent = `${((usedMem / totalMem) * 100).toFixed(1)}%`;
        } else {
            // In compare mode, just add a mini summary at bottom
            const summary = document.createElement('div');
            summary.className = 'mini-summary';
            summary.innerHTML = `<span style="color:var(--success-color);">Util: ${((usedMem / totalMem) * 100).toFixed(1)}%</span> | Free: ${totalMem - usedMem} KB`;
            targetNode.appendChild(summary);
        }
    }

    // =============================================
    // CHECKPOINT PANEL LOGIC
    // =============================================

    const cpToggle    = document.getElementById('checkpoint-toggle');
    const cpMenu      = document.getElementById('checkpoint-menu');
    const cpCloseBtn  = document.getElementById('cp-close-btn');
    const cpBadge     = document.getElementById('cp-badge');
    const cpList      = document.getElementById('cp-history-list');
    const rollbackBtn = document.getElementById('rollback-btn');
    const clearBtn    = document.getElementById('clear-history-btn');
    const cpStatus    = document.getElementById('cp-status-msg');

    // Toggle menu open/close
    cpToggle.addEventListener('click', () => {
        const isHidden = cpMenu.classList.contains('hidden');
        if (isHidden) {
            cpMenu.classList.remove('hidden');
            refreshCheckpointPanel();
        } else {
            cpMenu.classList.add('hidden');
        }
    });

    cpCloseBtn.addEventListener('click', () => {
        cpMenu.classList.add('hidden');
    });

    // Fetch history from backend and render
    async function refreshCheckpointPanel() {
        try {
            const res = await fetch(`${API_BASE}/api/history`);
            const data = await res.json();
            const history = data.history || [];

            // Update badge
            if (history.length > 0) {
                cpBadge.textContent = history.length;
                cpBadge.classList.remove('hidden');
            } else {
                cpBadge.classList.add('hidden');
            }

            // Enable/disable buttons
            rollbackBtn.disabled = history.length === 0;
            clearBtn.disabled    = history.length === 0;

            // Render list (newest first)
            if (history.length === 0) {
                cpList.innerHTML = '<p class="cp-empty">No checkpoints yet.<br>Run a simulation to begin.</p>';
                return;
            }

            cpList.innerHTML = '';
            [...history].reverse().forEach((item, idx) => {
                const stepNum = history.length - idx;
                const div = document.createElement('div');
                div.className = 'cp-item';

                const algoLabel = item.algorithm.replace(/-/g, ' ');
                const blocksStr = `Blocks: [${item.blocks.join(', ')}]`;

                div.innerHTML = `
                    <div class="cp-item-num">${stepNum}</div>
                    <div class="cp-item-info">
                        <div class="cp-item-algo">${algoLabel}</div>
                        <div class="cp-item-detail">${blocksStr}</div>
                    </div>
                    ${idx === 0 ? '<span class="cp-item-latest">latest</span>' : ''}
                `;
                cpList.appendChild(div);
            });

        } catch (err) {
            console.error('Failed to load checkpoint history:', err);
        }
    }

    // Show a temporary status message
    function showCpStatus(msg, type = 'success') {
        cpStatus.textContent = msg;
        cpStatus.className = `cp-status ${type}`;
        cpStatus.classList.remove('hidden');
        setTimeout(() => cpStatus.classList.add('hidden'), 3000);
    }

    // Rollback button
    rollbackBtn.addEventListener('click', async () => {
        try {
            rollbackBtn.disabled = true;
            rollbackBtn.textContent = 'Rolling back...';

            const res  = await fetch(`${API_BASE}/api/rollback`, { method: 'POST' });
            const data = await res.json();

            if (data.error) {
                showCpStatus(`⚠️ ${data.error}`, 'error');
            } else {
                showCpStatus(`✅ Rolled back! ${data.history_steps_remaining} checkpoint(s) remain.`, 'success');
                // Restore inputs in UI
                blocks    = data.restored_blocks;
                processes = data.restored_processes;
                renderInputs(blocksContainer,    blocks,    'block');
                renderInputs(processesContainer, processes, 'process');
            }

            await refreshCheckpointPanel();
        } catch (err) {
            showCpStatus('❌ Rollback failed.', 'error');
        } finally {
            rollbackBtn.textContent = '↩ Rollback Last';
        }
    });

    // Clear all button
    clearBtn.addEventListener('click', async () => {
        if (!confirm('Clear all checkpoints? This cannot be undone.')) return;
        try {
            await fetch(`${API_BASE}/api/history`, { method: 'DELETE' });
            showCpStatus('🗑 All checkpoints cleared.', 'success');
            await refreshCheckpointPanel();
        } catch (err) {
            showCpStatus('❌ Failed to clear history.', 'error');
        }
    });

    // Auto-refresh badge after every simulation
    const originalSimulateClick = simulateBtn.addEventListener;
    simulateBtn.addEventListener('click', async () => {
        // Wait briefly for the allocation to complete, then refresh badge
        setTimeout(refreshCheckpointPanel, 800);
    });

    // Initial badge load
    refreshCheckpointPanel();
});
