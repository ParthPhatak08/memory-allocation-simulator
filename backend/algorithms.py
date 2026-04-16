def first_fit(blocks, processes):
    allocation = [-1] * len(processes)
    blocks_copy = blocks.copy()
    
    for i, process in enumerate(processes):
        for j, block in enumerate(blocks_copy):
            if block >= process:
                allocation[i] = j
                blocks_copy[j] -= process
                break
                
    return {
        "allocation": allocation,
        "remaining_blocks": blocks_copy
    }

def best_fit(blocks, processes):
    allocation = [-1] * len(processes)
    blocks_copy = blocks.copy()
    
    for i, process in enumerate(processes):
        best_idx = -1
        for j, block in enumerate(blocks_copy):
            if block >= process:
                if best_idx == -1 or blocks_copy[best_idx] > block:
                    best_idx = j
        if best_idx != -1:
            allocation[i] = best_idx
            blocks_copy[best_idx] -= process

    return {
        "allocation": allocation,
        "remaining_blocks": blocks_copy
    }

def worst_fit(blocks, processes):
    allocation = [-1] * len(processes)
    blocks_copy = blocks.copy()
    
    for i, process in enumerate(processes):
        worst_idx = -1
        for j, block in enumerate(blocks_copy):
            if block >= process:
                if worst_idx == -1 or blocks_copy[worst_idx] < block:
                    worst_idx = j
        if worst_idx != -1:
            allocation[i] = worst_idx
            blocks_copy[worst_idx] -= process

    return {
        "allocation": allocation,
        "remaining_blocks": blocks_copy
    }

def next_fit(blocks, processes):
    allocation = [-1] * len(processes)
    blocks_copy = blocks.copy()
    
    if not blocks_copy:
        return {
            "allocation": allocation,
            "remaining_blocks": blocks_copy
        }

    last_idx = 0
    num_blocks = len(blocks_copy)
    
    for i, process in enumerate(processes):
        start_idx = last_idx
        while True:
            if blocks_copy[last_idx] >= process:
                allocation[i] = last_idx
                blocks_copy[last_idx] -= process
                break
            
            last_idx = (last_idx + 1) % num_blocks
            
            if last_idx == start_idx:
                break

    return {
        "allocation": allocation,
        "remaining_blocks": blocks_copy
    }
