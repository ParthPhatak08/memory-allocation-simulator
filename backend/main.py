from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import algorithms

app = FastAPI()

# Allow CORS for the frontend to communicate with the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


allocation_history = []


class AllocationRequest(BaseModel):
    algorithm: str
    blocks: List[int]
    processes: List[int]


@app.post("/api/allocate")
async def allocate_memory(req: AllocationRequest):

    
    allocation_history.append({
        "blocks": req.blocks.copy(),     
        "processes": req.processes.copy(),  
        "algorithm": req.algorithm          
    })

    if req.algorithm == "first-fit":
        result = algorithms.first_fit(req.blocks, req.processes)
    elif req.algorithm == "best-fit":
        result = algorithms.best_fit(req.blocks, req.processes)
    elif req.algorithm == "worst-fit":
        result = algorithms.worst_fit(req.blocks, req.processes)
    elif req.algorithm == "next-fit":
        result = algorithms.next_fit(req.blocks, req.processes)
    elif req.algorithm == "compare-all":
        return {
            "algorithm": "compare-all",
            "processes": req.processes,
            "original_blocks": req.blocks,
            "comparisons": {
                "First Fit": algorithms.first_fit(req.blocks, req.processes),
                "Best Fit": algorithms.best_fit(req.blocks, req.processes),
                "Worst Fit": algorithms.worst_fit(req.blocks, req.processes),
                "Next Fit": algorithms.next_fit(req.blocks, req.processes),
            }
        }
    else:
        return {"error": "Invalid Algorithm"}

    return {
        "algorithm": req.algorithm,
        "processes": req.processes,
        "original_blocks": req.blocks,
        "allocation": result["allocation"],
        "remaining_blocks": result["remaining_blocks"]
    }


# -------------------------------------------------------
# 🔙 ROLLBACK — restores the last saved memory state
# Pops the most recent checkpoint from the history stack
# -------------------------------------------------------
@app.post("/api/rollback")
async def rollback():
    if len(allocation_history) == 0:
        return {"error": "Nothing to rollback. History is empty."}

    # Pop last checkpoint (the state just before the last allocation)
    last_state = allocation_history.pop()

    return {
        "message": "Rollback successful. Memory restored to previous state.",
        "restored_blocks": last_state["blocks"],
        "restored_processes": last_state["processes"],
        "algorithm_was": last_state["algorithm"],
        "history_steps_remaining": len(allocation_history)
    }


# -------------------------------------------------------

# -------------------------------------------------------
@app.get("/api/history")
async def get_history():
    if len(allocation_history) == 0:
        return {"message": "No allocation history yet.", "history": []}

    return {
        "total_steps": len(allocation_history),
        "history": allocation_history
    }



@app.delete("/api/history")
async def clear_history():
    allocation_history.clear()
    return {"message": "History cleared. All checkpoints removed."}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
