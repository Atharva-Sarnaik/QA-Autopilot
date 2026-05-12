import sys
from agent import run_agent

def main():
    print("==============================================")
    print("STARTING ZERO-SCRIPT QA AUTOPILOT TEST SUITE")
    print("==============================================\n")
    
    goal = "Navigate to the shop, add the black shirt to the cart, and verify the checkout page loads."
    
    print("=> RUNNING AGAINST V1 (Standard Semantic DOM)")
    v1_url = "http://localhost:3000?version=1"
    v1_result = run_agent(start_url=v1_url, goal=goal)
    
    print("\n=> RUNNING AGAINST V2 (Aggressively Mutated DOM)")
    v2_url = "http://localhost:3000?version=2"
    v2_result = run_agent(start_url=v2_url, goal=goal)
    
    print("\n================================")
    print(f"V1 (Standard DOM)  : {'PASSED' if v1_result['success'] else 'FAILED'} ({v1_result['steps_taken']} steps)")
    if not v1_result['success']:
        print(f"  Reason: {v1_result['reason']}")
        print(f"  Final URL: {v1_result['final_url']}")
        
    print(f"V2 (Mutated DOM)   : {'PASSED' if v2_result['success'] else 'FAILED'} ({v2_result['steps_taken']} steps)")
    if not v2_result['success']:
        print(f"  Reason: {v2_result['reason']}")
        print(f"  Final URL: {v2_result['final_url']}")
    
    if v1_result['success'] and v2_result['success']:
        print("Zero-Script QA Autopilot: PROOF COMPLETE")
        print("================================")
        sys.exit(0)
    else:
        print("Zero-Script QA Autopilot: PROOF FAILED")
        print("================================")
        sys.exit(1)

if __name__ == "__main__":
    main()
