

const API_BASE = "http://localhost:3000/api/v1/silicon";
const SESSION_TOKEN = "silicon_agent_auth_uuid_7729";

async function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchState() {
  const res = await fetch(`${API_BASE}/state`, {
    headers: { "x-silicon-session": SESSION_TOKEN }
  });
  const data = await res.json();
  return data;
}

async function executeAction(action: string, parameters?: any) {
  const res = await fetch(`${API_BASE}/execute`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      session_token: SESSION_TOKEN,
      action,
      parameters
    })
  });
  return await res.json();
}

async function runHarness() {
  console.log("=========================================");
  console.log("SILICON TEST HARNESS INITIATED");
  console.log("=========================================");

  let state = await fetchState();
  console.log(`[STATE] Current Active Nodes: ${state.environment.active_nodes.length}`);
  
  if (state.environment.active_nodes.length < 2) {
    console.error("[ERROR] Insufficient nodes to form covalent bonds.");
    return;
  }

  // Find two nodes to bond
  const source = state.environment.active_nodes[0].id;
  const target = state.environment.active_nodes[1].id;

  console.log(`[ACTION] Executing Covalent Bond (Multiplicity: 1)`);
  console.log(`         Source: ${source} | Target: ${target}`);
  let result = await executeAction("BOND", {
    source_node: source,
    target_node: target,
    bond_multiplicity: 1
  });
  console.log(`[RESULT] ${result.action_status} - ${result.engine_logs}`);

  await delay(1000);

  state = await fetchState();
  const linkCount = state.environment.established_links.length;
  console.log(`[STATE] Active Covalent Links: ${linkCount}`);

  if (linkCount > 0) {
    console.log(`[ACTION] Executing Coherence Pulse`);
    result = await executeAction("PULSE");
    console.log(`[RESULT] ${result.action_status} - ${result.engine_logs}`);
  }

  console.log("=========================================");
  console.log("SILICON TEST HARNESS COMPLETE");
  console.log("=========================================");
}

runHarness().catch(console.error);
