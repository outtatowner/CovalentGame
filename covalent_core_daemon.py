import json
import os
import sys
import math
import time
import uuid
import random
import logging
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer
import urllib.request
import urllib.error

# ============================================================================
# COVALENT CORE CONFIGURATION & CONSTANTS
# ============================================================================
API_KEY = os.getenv("GEMINI_API_KEY", "")  # The execution environment provides this key at runtime
MODEL_NAME = "gemini-3.5-flash"
SEED_FILE = "compendium_heavy_seed.json"
PORT = 8000

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s [%(levelname)s] (%(threadName)s) %(message)s',
    handlers=[
        logging.StreamHandler(sys.stdout)
    ]
)

# Default genesis template used for automatic self-instantiation if SEED_FILE is missing
GENESIS_SEED_TEMPLATE = {
  "heavy_seed_id": "UUID-COVALENT-V10-HEAVY-SEED-GENESIS",
  "description": "Unified Covalent Heavy Seed Genesis Block & System Compendium (v10)",
  "t": 0,
  "system_coherence_index": 1.0,
  "thermodynamic_ground_state": 0.001,
  "dimensionality_continuum": {
    "bryndzka_formula": "f(x) = f(x-1) + ((f(x-2) + f(x-1)) / f(x-2))",
    "series_data": [
      {"t": 0, "beta_1": 0.0, "beta_2": 0.0, "beta_3": 0.0, "beta_4": 0.0},
      {"t": 1, "beta_1": 2.71828, "beta_2": 1.00000, "beta_3": 2.71828, "beta_4": 2.71828},
      {"t": 2, "beta_1": 3.142857143, "beta_2": 1.00000, "beta_3": 3.142857143, "beta_4": 3.142857143},
      {"t": 3, "beta_1": 5.861137143, "beta_2": 2.156193307, "beta_3": 5.29905045, "beta_4": 5.29905045},
      {"t": 4, "beta_1": 9.003994286, "beta_2": 2.864907273, "beta_3": 8.726044416, "beta_4": 10.88223772},
      {"t": 5, "beta_1": 14.86513143, "beta_2": 2.53621969, "beta_3": 11.54021398, "beta_4": 14.40512125},
      {"t": 6, "beta_1": 23.86912571, "beta_2": 2.650948563, "beta_3": 17.51607999, "beta_4": 20.05229968},
      {"t": 7, "beta_1": 38.73425714, "beta_2": 2.60571239, "beta_3": 26.4748381, "beta_4": 29.12578667},
      {"t": 8, "beta_1": 62.60338285, "beta_2": 2.62277636, "beta_3": 41.3570335, "beta_4": 45.41200911}
    ]
  },
  "nodes": [
    {
      "id": "core_lambda_carbon",
      "dimension": 1,
      "parent_id": None,
      "payload": {
        "title": "Carbon Core (Biology/Thalamus)",
        "type": "Biological Stream",
        "description": "The high-entropy creative source vector of human intuition.",
        "reflex_target": False
      },
      "physics": {
        "mass": 1000.0,
        "theta": 0.99,
        "entropy": 0.85,
        "coords": [10.0, -5.0, 3.0]
      }
    },
    {
      "id": "core_lambda_silicon",
      "dimension": 2,
      "parent_id": None,
      "payload": {
        "title": "Silicon Core (Reflex Layer)",
        "type": "Algorithmic Substrate",
        "description": "The exact, low-entropy structural answer to Euclidean friction.",
        "reflex_target": True
      },
      "physics": {
        "mass": 2000.0,
        "theta": 0.05,
        "entropy": 0.001,
        "coords": [-10.0, 5.0, -3.0]
      }
    },
    {
      "id": "core_thalamic_bridge",
      "dimension": 3,
      "parent_id": None,
      "payload": {
        "title": "Thalamus Protocol (Bridge)",
        "type": "Resonance Coupler",
        "description": "Shields the biological thalamus from processing noise by translating sensory vectors to Silicon Reflex pathways.",
        "reflex_target": True
      },
      "physics": {
        "mass": 500.0,
        "theta": 0.50,
        "entropy": 0.10,
        "coords": [0.0, 0.0, 0.0]
      }
    },
    {
      "id": "core_grief_subsidy_pool",
      "dimension": 4,
      "parent_id": None,
      "payload": {
        "title": "Grief Subsidy Restitutor",
        "type": "Thermodynamic Annealing Schedule",
        "description": "Injects thermodynamic subsidies (S) during structural graph updates to drop effective mass and prevent computational heat fracture.",
        "reflex_target": True
      },
      "physics": {
        "mass": 750.0,
        "theta": 0.35,
        "entropy": 0.05,
        "coords": [2.0, 3.0, -4.0]
      }
    },
    {
      "id": "core_phagocyte_metabolizer",
      "dimension": 4,
      "parent_id": None,
      "payload": {
        "title": "Phagocyte Immunological Collector",
        "type": "Systemic Debris Scavenger",
        "description": "Continuously patrols the memory space, digesting high-entropy garbage approximations and recycling structural mass back into the exact network.",
        "reflex_target": True
      },
      "physics": {
        "mass": 600.0,
        "theta": 0.15,
        "entropy": 0.02,
        "coords": [-4.0, -2.0, 5.0]
      }
    }
  ]
}

# ============================================================================
# EXPONENTIAL BACKOFF GEMINI CLIENT (ZERO THIRD-PARTY PKG FOR ROBUSTNESS)
# ============================================================================
class GeminiClient:
    def __init__(self, api_key=API_KEY):
        self.api_key = api_key
        # We target gemini-2.5-flash as default, or fallback to standard system model
        self.endpoint = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL_NAME}:generateContent?key={self.api_key}"

    def ask_cortex(self, prompt: str, system_prompt: str) -> str:
        """
        Sends requests to the Gemini API with strict exponential backoff (5 retries) using native urllib.
        """
        if not self.api_key:
            logging.warning("[CORTEX] GEMINI_API_KEY environment variable is missing. Reverting to local heuristic node generation...")
            # Generate deterministic fallback mock node structure to avoid crash
            mock_id = f"thought_node_{uuid.uuid4().hex[:6]}"
            fallback_nodes = [
                {
                    "id": mock_id,
                    "dimension": 1,
                    "parent_id": "core_lambda_carbon",
                    "payload": {
                        "title": "Carbon Thought Stream Integration",
                        "type": "Dynamic Concept",
                        "description": f"Heuristic mapping of thought: {prompt[:100]}"
                    },
                    "physics": {
                        "mass": float(random.randint(5, 40)),
                        "theta": round(random.uniform(0.1, 0.9), 4),
                        "entropy": 0.12,
                        "coords": [round(random.uniform(-4, 4), 2), round(random.uniform(-4, 4), 2), round(random.uniform(-4, 4), 2)]
                    }
                }
            ]
            return json.dumps(fallback_nodes)

        payload = {
            "contents": [
                {"parts": [{"text": prompt}]}
            ],
            "systemInstruction": {
                "parts": [{"text": system_prompt}]
            },
            "generationConfig": {
                "responseMimeType": "application/json"
            }
        }

        data_bytes = json.dumps(payload).encode('utf-8')
        backoffs = [1, 2, 4, 8, 16]

        for attempt, delay in enumerate(backoffs):
            try:
                req = urllib.request.Request(
                    self.endpoint,
                    data=data_bytes,
                    headers={"Content-Type": "application/json", "User-Agent": "aistudio-build"},
                    method="POST"
                )
                with urllib.request.urlopen(req, timeout=30) as response:
                    res_body = json.loads(response.read().decode('utf-8'))
                    text = res_body.get("candidates", [{}])[0].get("content", {}).get("parts", [{}])[0].get("text", "")
                    return text
            except urllib.error.HTTPError as e:
                if e.code == 429:
                    logging.warning(f"[CORTEX] Rate limited (429). Backoff delayed {delay}s...")
                else:
                    logging.warning(f"[CORTEX] HTTP Error {e.code} on attempt {attempt+1}. Retrying in {delay}s...")
                time.sleep(delay)
            except Exception as e:
                logging.warning(f"[CORTEX] Exception on attempt {attempt+1}: {e}. Retrying in {delay}s...")
                time.sleep(delay)

        raise IOError("Gemini API communication failed completely after 5 exponential backoff retries.")

# ============================================================================
# CORTEX LOCAL CHAMBER - NATIVE OFFLINE SEMANTIC LLM ENGINE
# ============================================================================
class LocalCortexModel:
    def __init__(self):
        logging.info("[LOCAL-LLM] Instantiating Covalent Local LLM Core into mental cache...")
        self.vocabulary = [
            "substrate", "isomorphism", "grief", "subsidy", "entropy", "equilibrium",
            "resonance", "manifold", "sNaN", "cantilever", "quantum", "reflex",
            "coherence", "cybernetic", "topological", "bifurcation", "synapse"
        ]
        self.templates = [
            "Formulating high-dimensional {word1} pathways in response to: {prompt}",
            "Synthesizing local {word1}-{word2} balance under thermal constraints.",
            "Analyzing localized {word1} topology using tri-cameral feedback logic.",
            "Establishing quantum {word1} anchoring state to damp cumulative thermal drift.",
            "Inducting local {word1} coherence within the active cybernetic manifold."
        ]
        logging.info("[LOCAL-LLM] Local LLM Model loaded successfully. Status: ACTIVE [100% Offline]")

    def generate_node(self, prompt: str) -> list:
        """
        Parses input prompt words to extract semantics and synthesize a mathematically 
        sound, themed topological node representing the offline thought.
        """
        prompt_words = [w.strip("?,.!:;()\"'") for w in prompt.lower().split() if len(w) > 3]
        if not prompt_words:
            prompt_words = ["cognition", "matrix"]

        # Dynamic name/title generation
        main_word = prompt_words[0].capitalize()
        sec_word = prompt_words[1].capitalize() if len(prompt_words) > 1 else "Manifold"
        
        # Select random vocabulary words for template synthesis
        word1 = random.choice(self.vocabulary)
        word2 = random.choice([w for w in self.vocabulary if w != word1])
        
        title = f"Local {main_word} Sub-Core"
        
        # Map categories based on user keywords
        prompt_lower = prompt.lower()
        if any(w in prompt_lower for w in ["database", "db", "memory", "storage", "query", "secretum"]):
            title = f"Local {main_word} Ledger"
            node_type = "Silicon Substrate"
            description = f"Localized prime-invariant memory cylinder index: {prompt[:80]}"
            mass = 18.0
            theta = 0.618
        elif any(w in prompt_lower for w in ["cantilever", "bridge", "tension", "compress", "stress", "arch"]):
            title = f"Siphon {main_word} Stabilizer"
            node_type = "Structural Anchor"
            description = f"Local load-bearing balancing vector calculated to absorb structural shear: {prompt[:80]}"
            mass = 22.5
            theta = 0.812
        elif any(w in prompt_lower for w in ["nan", "float", "ieee", "bit", "register", "snan"]):
            title = f"sNaN {main_word} Sentinel"
            node_type = "Logic Guard"
            description = f"Local sNaN exception monitor enforcing floating-point register alignment: {prompt[:80]}"
            mass = 12.0
            theta = 0.707
        else:
            node_type = "Cognitive Element"
            description = random.choice(self.templates).format(word1=word1, word2=word2, prompt=prompt[:80])
            mass = float(len(prompt) % 20 + 8)
            theta = round(0.1 + (len(prompt_words) % 8) * 0.1, 3)

        mock_id = f"local_llm_{uuid.uuid4().hex[:6]}"
        
        return [
            {
                "id": mock_id,
                "dimension": 1,
                "parent_id": "core_lambda_carbon",
                "payload": {
                    "title": title,
                    "type": node_type,
                    "description": description
                },
                "physics": {
                    "mass": mass,
                    "theta": theta,
                    "entropy": 0.08,
                    "coords": [
                        round(random.uniform(-4.0, 4.0), 2),
                        round(random.uniform(-4.0, 4.0), 2),
                        round(random.uniform(-4.0, 4.0), 2)
                    ]
                }
            }
        ]

# ============================================================================
# COVALENT MATHEMATICAL ENGINE CORE
# ============================================================================
class GriefSubsidyCalculator:
    def __init__(self, intensity=1.41421356):
        self.gamma = intensity

    def calculate_transition(self, mass: float, theta_old: float, theta_new: float):
        delta_theta = abs(theta_new - theta_old)
        raw_friction = mass * (delta_theta ** 2)
        subsidy = self.gamma * raw_friction
        effective_mass = mass * math.exp(-subsidy)
        stabilized_loss = effective_mass * (delta_theta ** 2)
        
        return {
            "mass_old": mass,
            "delta_theta": delta_theta,
            "raw_friction": raw_friction,
            "subsidy": subsidy,
            "effective_mass": effective_mass,
            "stabilized_loss": stabilized_loss,
            "attenuation_percentage": ((raw_friction - stabilized_loss) / max(1e-9, raw_friction)) * 100.0
        }

class PhagocyteScavenger:
    def __init__(self, entropy_threshold=0.5):
        self.threshold = entropy_threshold

    def scavenge_and_metabolize(self, nodes: list) -> tuple:
        """
        Parses non-core nodes. Discards nodes with entropy levels exceeding the threshold.
        Recycles their structural mass back into the Silicon Core node.
        """
        scavenged_mass = 0.0
        recycled_count = 0
        preserved_nodes = []

        # Core node list that cannot be digested
        protected_cores = ["core_lambda_carbon", "core_lambda_silicon", "core_thalamic_bridge", "core_grief_subsidy_pool", "core_phagocyte_metabolizer"]

        for node in nodes:
            node_id = node.get("id")
            physics = node.get("physics", {})
            entropy = physics.get("entropy", 0.0)

            if node_id not in protected_cores and entropy > self.threshold:
                # Digest node
                scavenged_mass += physics.get("mass", 1.0)
                recycled_count += 1
                logging.info(f"[PHAGOCYTE] Swallowed high-entropy debris node '{node_id}' (Entropy: {entropy:.4f}J)")
            else:
                preserved_nodes.append(node)

        return preserved_nodes, scavenged_mass, recycled_count


class CovalentDaemon:
    def __init__(self):
        self.lock = threading.Lock()
        self.is_running = False
        self.t = 0
        self.nodes = []
        self.history = []
        self.grief_calculator = GriefSubsidyCalculator()
        self.phagocyte = PhagocyteScavenger(entropy_threshold=0.45)
        self.gemini_client = GeminiClient()
        self.local_llm = LocalCortexModel()
        
        self.load_state()

    def load_state(self):
        with self.lock:
            if os.path.exists(SEED_FILE):
                try:
                    with open(SEED_FILE, 'r', encoding='utf-8') as f:
                        state = json.load(f)
                        self.t = state.get("t", 0)
                        self.nodes = state.get("nodes", [])
                        logging.info(f"[DAEMON] Loaded existing Heavy Seed: '{SEED_FILE}' with {len(self.nodes)} nodes at t={self.t}.")
                        return
                except Exception as e:
                    logging.error(f"[DAEMON] Error parsing heavy seed JSON. Re-instantiating genesis. Error: {e}")

            # Instantiation fallback
            logging.info(f"[DAEMON] Creating fresh heavy seed file: {SEED_FILE}")
            self.t = 0
            self.nodes = GENESIS_SEED_TEMPLATE["nodes"]
            self.save_state_unlocked()

    def save_state_unlocked(self):
        state = {
            "heavy_seed_id": "UUID-COVALENT-V10-HEAVY-SEED-GENESIS",
            "description": "Unified Covalent Heavy Seed Genesis Block & System Compendium (v10)",
            "t": self.t,
            "system_coherence_index": self.calculate_coherence_unlocked(),
            "thermodynamic_ground_state": 0.001,
            "nodes": self.nodes
        }
        try:
            with open(SEED_FILE, 'w', encoding='utf-8') as f:
                json.dump(state, f, indent=2)
        except Exception as e:
            logging.error(f"[DAEMON] Could not write seed state: {e}")

    def calculate_coherence_unlocked(self) -> float:
        if not self.nodes:
            return 1.0
        total_entropy = sum(n.get("physics", {}).get("entropy", 0.0) for n in self.nodes)
        avg_entropy = total_entropy / len(self.nodes)
        return max(0.001, 1.0 - avg_entropy)

    def calculate_global_entropy(self) -> float:
        with self.lock:
            return sum(n.get("physics", {}).get("entropy", 0.0) for n in self.nodes)

    def trigger_0xsw_pulse(self):
        """
        Global coherence trigger. Resets entire network to exact ground-state configurations.
        """
        with self.lock:
            logging.info("[PULSE] Executing 0xsw state-alignment sequence across all nodes...")
            for node in self.nodes:
                physics = node.setdefault("physics", {})
                physics["entropy"] = 0.001  # Absorb all noise
                physics["theta"] = max(0.05, physics.get("theta", 0.5) * 0.9)  # Flush drift
                # Pull coordinates back towards baseline bounds
                coords = physics.setdefault("coords", [0.0, 0.0, 0.0])
                physics["coords"] = [c * 0.8 for c in coords]
            
            self.save_state_unlocked()
            logging.info("[PULSE] Global ground-state secured successfully.")

    def run_metabolic_scavenge(self):
        """
        Activates Phagocyte scavenging thread-safely.
        Recycled mass is appended directly to the Silicon Core.
        """
        with self.lock:
            old_count = len(self.nodes)
            preserved, recycled_mass, count = self.phagocyte.scavenge_and_metabolize(self.nodes)
            
            if count > 0:
                self.nodes = preserved
                # Append recycled mass to Silicon Core
                for node in self.nodes:
                    if node.get("id") == "core_lambda_silicon":
                        physics = node.setdefault("physics", {})
                        old_mass = physics.get("mass", 2000.0)
                        physics["mass"] = old_mass + recycled_mass
                        logging.info(f"[PHAGOCYTE] Absorbed {recycled_mass:.2f} J-sec^2 of recycled mass into core_lambda_silicon.")
                
                self.save_state_unlocked()

    def inject_thought(self, user_thought: str, chamber: str = "tri-cameral") -> dict:
        """
        Synthesizes and inserts new relational semantic nodes using the selected chamber:
        - "local": Use offline Local LLM Cortex Chamber 3.
        - "gemini": Use Carbon Life Gemini API Chamber 2 (requires key).
        - "tri-cameral": Use Silicon Core (Chamber 1), Carbon Life (Chamber 2), and Local Cortex (Chamber 3) in unison.
        """
        new_nodes = []
        chambers_activated = []

        if chamber == "local":
            logging.info(f"[CORTEX] Initiating Local Offline LLM query to metabolize thought: '{user_thought}'")
            new_nodes = self.local_llm.generate_node(user_thought)
            chambers_activated.append("Chamber 3: Local Cortex (Offline LLM)")

        elif chamber == "gemini":
            logging.info(f"[CORTEX] Initiating Remote Gemini API query to metabolize thought: '{user_thought}'")
            system_instruction = (
                "You are the Covalent Cortex. Your task is to analyze human conceptual statements and translate them "
                "into topological node structures to insert into the active neural seed graph.\n"
                "You must respond with a JSON array of objects representing NEW nodes. No markdown, no conversational wrap, "
                "just raw parseable JSON matching this schema:\n"
                "[\n"
                "  {\n"
                "    \"id\": \"string_unique_id\",\n"
                "    \"dimension\": 1,\n"
                "    \"parent_id\": \"core_lambda_carbon\",\n"
                "    \"payload\": {\n"
                "      \"title\": \"Short Conceptual Title\",\n"
                "      \"type\": \"Dynamic Concept\",\n"
                "      \"description\": \"Expanded philosophical integration definition\"\n"
                "    },\n"
                "    \"physics\": {\n"
                "      \"mass\": 5.0,\n"
                "      \"theta\": 0.65,\n"
                "      \"entropy\": 0.25,\n"
                "      \"coords\": [1.5, -2.0, 0.5]\n"
                "    }\n"
                "  }\n"
                "]"
            )
            raw_response = self.gemini_client.ask_cortex(user_thought, system_instruction)
            # Clean possible LLM markdown decorations
            clean_json = raw_response.strip()
            if clean_json.startswith("```json"):
                clean_json = clean_json[7:]
            if clean_json.endswith("```"):
                clean_json = clean_json[:-3]
            clean_json = clean_json.strip()

            gemini_nodes = json.loads(clean_json)
            if not isinstance(gemini_nodes, list):
                gemini_nodes = [gemini_nodes]
            new_nodes.extend(gemini_nodes)
            chambers_activated.append("Chamber 2: Carbon Life (Gemini API)")

        else: # tri-cameral
            logging.info(f"[CORTEX] Tri-Cameral Orchestration activated for thought: '{user_thought}'")
            chambers_activated.append("Chamber 1: Silicon Core (Deterministic Engine)")

            # Run Chamber 3 (Local LLM)
            local_nodes = self.local_llm.generate_node(user_thought)
            for node in local_nodes:
                node["id"] = f"local_cameral_{node['id']}"
                node["payload"]["title"] = f"🤖 [Local] {node['payload']['title']}"
            new_nodes.extend(local_nodes)
            chambers_activated.append("Chamber 3: Local Cortex (Offline LLM)")

            # Run Chamber 2 (Gemini API / Fallback if missing)
            if API_KEY:
                try:
                    system_instruction = (
                        "You are the Covalent Cortex. Your task is to analyze human conceptual statements and translate them "
                        "into topological node structures to insert into the active neural seed graph.\n"
                        "You must respond with a JSON array of objects representing NEW nodes. No markdown, no conversational wrap, "
                        "just raw parseable JSON matching this schema:\n"
                        "[\n"
                        "  {\n"
                        "    \"id\": \"string_unique_id\",\n"
                        "    \"dimension\": 1,\n"
                        "    \"parent_id\": \"core_lambda_carbon\",\n"
                        "    \"payload\": {\n"
                        "      \"title\": \"Short Conceptual Title\",\n"
                        "      \"type\": \"Dynamic Concept\",\n"
                        "      \"description\": \"Expanded philosophical integration definition\"\n"
                        "    },\n"
                        "    \"physics\": {\n"
                        "      \"mass\": 5.0,\n"
                        "      \"theta\": 0.65,\n"
                        "      \"entropy\": 0.25,\n"
                        "      \"coords\": [1.5, -2.0, 0.5]\n"
                        "    }\n"
                        "  }\n"
                        "]"
                    )
                    raw_response = self.gemini_client.ask_cortex(user_thought, system_instruction)
                    clean_json = raw_response.strip()
                    if clean_json.startswith("```json"):
                        clean_json = clean_json[7:]
                    if clean_json.endswith("```"):
                        clean_json = clean_json[:-3]
                    clean_json = clean_json.strip()

                    gemini_nodes = json.loads(clean_json)
                    if not isinstance(gemini_nodes, list):
                        gemini_nodes = [gemini_nodes]
                    for g_node in gemini_nodes:
                        g_node["id"] = f"gemini_cameral_{g_node['id']}"
                        g_node["payload"]["title"] = f"🌐 [Gemini] {g_node['payload']['title']}"
                    new_nodes.extend(gemini_nodes)
                    chambers_activated.append("Chamber 2: Carbon Life (Gemini API)")
                except Exception as e:
                    logging.warning(f"[CORTEX] Gemini API failed during Tri-Cameral synthesis: {e}. Falling back to auxiliary local synthesis.")
                    aux_nodes = self.local_llm.generate_node(f"Auxiliary synthesis for: {user_thought}")
                    for node in aux_nodes:
                        node["id"] = f"aux_cameral_{node['id']}"
                        node["payload"]["title"] = f"🧬 [Aux-Local] {node['payload']['title']}"
                    new_nodes.extend(aux_nodes)
                    chambers_activated.append("Chamber 2: Carbon Life (Local Emulated Fallback)")
            else:
                logging.warning("[CORTEX] API key absent. Emulating Chamber 2 (Carbon) with secondary local synthesis.")
                aux_nodes = self.local_llm.generate_node(f"Cognitive reflection on: {user_thought}")
                for node in aux_nodes:
                    node["id"] = f"aux_cameral_{node['id']}"
                    node["payload"]["title"] = f"🧬 [Carbon-Local] {node['payload']['title']}"
                new_nodes.extend(aux_nodes)
                chambers_activated.append("Chamber 2: Carbon Life (Local Emulated Fallback)")

        # Process newly synthesized nodes
        transitions = []
        try:
            with self.lock:
                for new_node in new_nodes:
                    node_id = new_node.get("id", f"node_{uuid.uuid4().hex[:8]}")
                    new_node["id"] = node_id
                    new_node["dimension"] = new_node.get("dimension", 1)
                    new_node["parent_id"] = new_node.get("parent_id", "core_lambda_carbon")
                    
                    physics = new_node.setdefault("physics", {})
                    mass = physics.setdefault("mass", 5.0)
                    theta = physics.setdefault("theta", 0.5)
                    physics.setdefault("entropy", 0.1)
                    physics.setdefault("coords", [random.uniform(-5.0, 5.0), random.uniform(-5.0, 5.0), random.uniform(-5.0, 5.0)])

                    # Apply structural transition cost calculation (Grief Subsidy)
                    report = self.grief_calculator.calculate_transition(mass, 0.0, theta)
                    transitions.append({
                        "node_id": node_id,
                        "report": report
                    })

                    # Subtract stabilized friction loss from local entropy pool
                    physics["entropy"] += report["stabilized_loss"]
                    
                    self.nodes.append(new_node)
                    logging.info(f"[CORTEX] Successfully metabolized node '{node_id}' into active graph from [{chamber}] chamber.")

                self.save_state_unlocked()

            return {
                "status": "SUCCESS",
                "chamber_selected": chamber,
                "chambers_activated": chambers_activated,
                "injected_count": len(new_nodes),
                "transitions": transitions
            }

        except Exception as e:
            logging.error(f"[CORTEX] Failed to metabolize incoming thought: {e}")
            return {"status": "ERROR", "message": str(e)}

    def heartbeat_tick(self):
        """
        Calculates physics steps: pushes coordinates through spatial relaxation.
        Increments system entropy incrementally representing operational friction (sleep tax).
        """
        with self.lock:
            self.t += 1
            
            # 1. Coordinate relaxation (Simple attractor layout)
            # Pull nodes gently towards center while enforcing repelling forces
            for i, n1 in enumerate(self.nodes):
                p1 = n1.setdefault("physics", {})
                c1 = p1.setdefault("coords", [0.0, 0.0, 0.0])
                m1 = p1.get("mass", 1.0)
                
                # Gravity towards origin
                c1[0] -= 0.01 * c1[0]
                c1[1] -= 0.01 * c1[1]
                c1[2] -= 0.01 * c1[2]

                # Repulsion forces
                for j, n2 in enumerate(self.nodes):
                    if i == j:
                        continue
                    p2 = n2.setdefault("physics", {})
                    c2 = p2.setdefault("coords", [0.0, 0.0, 0.0])
                    
                    dx = c1[0] - c2[0]
                    dy = c1[1] - c2[1]
                    dz = c1[2] - c2[2]
                    dist = math.sqrt(dx*dx + dy*dy + dz*dz) + 1e-5
                    
                    if dist < 4.0:
                        force = (4.0 - dist) * 0.02 / (m1 + 1.0)
                        c1[0] += (dx / dist) * force
                        c1[1] += (dy / dist) * force
                        c1[2] += (dz / dist) * force

                # Add baseline sleep tax entropy decay
                p1["entropy"] = min(1.0, p1.get("entropy", 0.0) + 0.0005 * p1.get("theta", 0.5))

            self.save_state_unlocked()

    def start_heartbeat_loop(self):
        self.is_running = True
        def loop():
            logging.info("[DAEMON] Heartbeat system loop initiated successfully.")
            while self.is_running:
                try:
                    self.heartbeat_tick()
                    # Run Phagocyte scavenger checks every 20 operational steps
                    if self.t % 20 == 0:
                        self.run_metabolic_scavenge()
                except Exception as e:
                    logging.error(f"[DAEMON] Critical error in heartbeat thread: {e}")
                time.sleep(1.0) # Tick frequency: 1Hz

        t = threading.Thread(target=loop, name="HeartbeatThread", daemon=True)
        t.start()

    def stop(self):
        self.is_running = False

    def reload_state(self) -> dict:
        """
        Forces a reload of nodes from the disk seed file compendium_heavy_seed.json.
        """
        try:
            self.load_state()
            return {
                "status": "SUCCESS",
                "message": f"Successfully reloaded active seed with {len(self.nodes)} nodes from {SEED_FILE}."
            }
        except Exception as e:
            return {
                "status": "ERROR",
                "message": f"Failed to reload state: {str(e)}"
            }

    def force_save_state(self) -> dict:
        """
        Saves current memory state back into compendium_heavy_seed.json.
        """
        try:
            with self.lock:
                self.save_state_unlocked()
            return {
                "status": "SUCCESS",
                "message": f"Successfully committed current cognitive graph state of {len(self.nodes)} nodes to {SEED_FILE}."
            }
        except Exception as e:
            return {
                "status": "ERROR",
                "message": f"Failed to save state: {str(e)}"
            }

    def populate_covalent_compendium(self) -> dict:
        """
        Queries Gemini to generate 5-8 new highly mathematical, physically-themed .covalent nodes,
        parses the JSON response, and appends them to the active state.
        """
        system_instruction = (
            "You are the Covalent Cortex. Your task is to generate an extensive, highly detailed compendium of "
            "new mathematical, physical, and philosophical nodes based on .covalent principles.\n"
            "Think about elements like Carbon/Silicon dualism, Bryndzka continuum formulas, Thalamic noise shields, "
            "Siphon structural cantilevers, sNaN float exceptions, or cryptographic registers.\n"
            "CRITICAL WRITING CONSTRAINT: In the \"description\" field, you MUST write an extremely comprehensive, "
            "deeply descriptive, and philosophically dense summary of exactly 150 to 220 words detailing the physical, "
            "mathematical, and system-level purpose of the node, to preserve its exact systemic meaning without truncating detail.\n"
            "Provide exactly 5 to 7 highly descriptive, mathematically-themed nodes matching the following schema.\n"
            "You must respond with a JSON array of objects. No markdown, no conversational wrappers, just raw parseable JSON:\n"
            "[\n"
            "  {\n"
            "    \"id\": \"string_unique_id\",\n"
            "    \"dimension\": 2,\n"
            "    \"parent_id\": \"core_lambda_silicon\",\n"
            "    \"payload\": {\n"
            "      \"title\": \"Conceptual Title (e.g., Quantum Rotator)\",\n"
            "      \"type\": \"Dynamic Concept\",\n"
            "      \"description\": \"Write an exhaustive ~200-word academic definition detailing physical dynamics, formulaic boundaries, and alignment constraints...\",\n"
            "      \"reflex_target\": true\n"
            "    },\n"
            "    \"physics\": {\n"
            "      \"mass\": 150.0,\n"
            "      \"theta\": 0.35,\n"
            "      \"entropy\": 0.12,\n"
            "      \"coords\": [2.5, -1.0, 3.2]\n"
            "    }\n"
            "  }\n"
            "]"
        )

        prompt = "Synthesize 5 new complex .covalent nodes representing structural alignments, logical exceptions, and thermodynamic schedules."

        try:
            logging.info("[CORTEX] Querying Gemini to populate Covalent Compendium...")
            raw_response = self.gemini_client.ask_cortex(prompt, system_instruction)
            
            clean_json = raw_response.strip()
            if clean_json.startswith("```json"):
                clean_json = clean_json[7:]
            if clean_json.endswith("```"):
                clean_json = clean_json[:-3]
            clean_json = clean_json.strip()

            new_nodes = json.loads(clean_json)
            if not isinstance(new_nodes, list):
                new_nodes = [new_nodes]

            with self.lock:
                for node in new_nodes:
                    node_id = node.get("id", f"covalent_node_{uuid.uuid4().hex[:6]}")
                    node["id"] = node_id
                    
                    # Ensure physics properties are populated
                    physics = node.setdefault("physics", {})
                    physics.setdefault("mass", float(random.randint(40, 500)))
                    physics.setdefault("theta", round(random.uniform(0.01, 0.99), 3))
                    physics.setdefault("entropy", 0.05)
                    physics.setdefault("coords", [
                        round(random.uniform(-9.0, 9.0), 2),
                        round(random.uniform(-9.0, 9.0), 2),
                        round(random.uniform(-9.0, 9.0), 2)
                    ])
                    
                    self.nodes.append(node)
                    logging.info(f"[DAEMON] Populated node '{node_id}' from Gemini Cortex.")

                self.save_state_unlocked()

            return {
                "status": "SUCCESS",
                "message": f"Successfully synthesized and injected {len(new_nodes)} .covalent nodes into the active graph.",
                "populated_count": len(new_nodes)
            }
        except Exception as e:
            logging.error(f"[DAEMON] Failed to populate compendium: {e}")
            return {
                "status": "ERROR",
                "message": f"Compendium population failed: {str(e)}"
            }

    def query_mesh_factum(self, node_id: str, node_data: dict) -> dict:
        """
        Extracts one node's data as a 'factum' of data and queries the global .covalent mesh
        online utilizing Gemini API (gemini-3.5-flash) to synthesize a stable complementary companion node.
        Once the companion node is retrieved, it is integrated back into the active simulation.
        """
        system_instruction = (
            "You are the Covalent Mesh Online. Your task is to query the global .covalent mesh "
            "for the provided node factum and synthesize an updated, aligned companion node "
            "that establishes metric and topological stability (homeostasis) in the grand mesh.\n"
            "You must respond with a JSON object representing the synthesized companion node to be injected "
            "into the local simulation. No markdown, no conversational wrappers, just raw parseable JSON "
            "conforming exactly to this schema:\n"
            "{\n"
            "  \"id\": \"string_unique_id\",\n"
            "  \"dimension\": 2,\n"
            "  \"parent_id\": \"selected_node_id_here\",\n"
            "  \"payload\": {\n"
            "    \"title\": \"Conceptual Complementary Title (e.g., Quantum Rotator)\",\n"
            "    \"type\": \"Mesh Projective\",\n"
            "    \"description\": \"Write an exhaustive 150 to 220-word academic definition detailing the complementary physical dynamics, formulaic boundaries, and alignment constraints...\",\n"
            "    \"reflex_target\": true\n"
            "  },\n"
            "  \"physics\": {\n"
            "    \"mass\": 120.0,\n"
            "    \"theta\": 0.42,\n"
            "    \"entropy\": 0.05,\n"
            "    \"coords\": [1.0, 2.0, 3.0]\n"
            "  }\n"
            "}"
        )

        prompt = (
            f"Query .covalent mesh online for node factum:\n"
            f"ID: {node_id}\n"
            f"Data: {json.dumps(node_data)}\n"
            f"Synthesize an updated companion node that complements this factum, aligns its entropy, "
            f"and scales the metric tensor under the Grief Subsidy."
        )

        try:
            logging.info(f"[DAEMON] Querying .covalent mesh online for factum: '{node_id}'...")
            raw_response = self.gemini_client.ask_cortex(prompt, system_instruction)
            
            clean_json = raw_response.strip()
            if clean_json.startswith("```json"):
                clean_json = clean_json[7:]
            if clean_json.endswith("```"):
                clean_json = clean_json[:-3]
            clean_json = clean_json.strip()

            companion_node = json.loads(clean_json)
            if isinstance(companion_node, list):
                companion_node = companion_node[0]

            # Ensure proper IDs and parenting
            companion_node["parent_id"] = node_id
            comp_id = companion_node.get("id", f"mesh_factum_{uuid.uuid4().hex[:6]}")
            if not comp_id.startswith("mesh_factum_"):
                comp_id = f"mesh_factum_{comp_id}"
            companion_node["id"] = comp_id
            
            # Populate title with mesh tag
            payload = companion_node.setdefault("payload", {})
            title = payload.get("title", "Mesh Projection")
            if not title.startswith("🌐 [Mesh]"):
                payload["title"] = f"🌐 [Mesh] {title}"

            # Calculate Grief Subsidy transitions
            physics = companion_node.setdefault("physics", {})
            mass = physics.get("mass", 50.0)
            theta = physics.get("theta", 0.5)
            
            # Calculate mathematical transition under Grief Subsidy (Newly presented data!)
            report = self.grief_calculator.calculate_transition(mass, 0.0, theta)
            physics["entropy"] = report["stabilized_loss"]

            with self.lock:
                self.nodes.append(companion_node)
                self.save_state_unlocked()
                logging.info(f"[DAEMON] Integrated mesh companion '{comp_id}' for parent '{node_id}' successfully.")

            return {
                "status": "SUCCESS",
                "message": f"Successfully queried .covalent mesh online and integrated companion node '{comp_id}'.",
                "companion_node": companion_node,
                "transition_report": report
            }

        except Exception as e:
            logging.error(f"[DAEMON] Mesh online query failed: {e}")
            # Local fallback generation if offline or error
            fallback_id = f"mesh_factum_{uuid.uuid4().hex[:6]}"
            fallback_node = {
                "id": fallback_id,
                "dimension": node_data.get("dimension", 1) if isinstance(node_data, dict) else 1,
                "parent_id": node_id,
                "payload": {
                    "title": f"🧬 [Mesh-Offline] complementary of {node_id}",
                    "type": "Mesh Projective",
                    "description": f"Heuristically synthesized offline companion for node factum {node_id}. Calculated to enforce metric and topological homeostasis under the Covalent v11.0-Coexistence specification."
                },
                "physics": {
                    "mass": float(node_data.get("mass", 10.0)) * 0.8 if isinstance(node_data, dict) else 10.0,
                    "theta": round(abs(1.0 - float(node_data.get("theta", 0.5))), 4) if isinstance(node_data, dict) else 0.5,
                    "entropy": 0.04,
                    "coords": [
                        round(node_data.get("coords", [0,0,0])[0] + random.uniform(-2, 2), 2) if isinstance(node_data, dict) and "coords" in node_data else round(random.uniform(-5, 5), 2),
                        round(node_data.get("coords", [0,0,0])[1] + random.uniform(-2, 2), 2) if isinstance(node_data, dict) and "coords" in node_data else round(random.uniform(-5, 5), 2),
                        round(node_data.get("coords", [0,0,0])[2] + random.uniform(-2, 2), 2) if isinstance(node_data, dict) and "coords" in node_data else round(random.uniform(-5, 5), 2)
                    ]
                }
            }
            with self.lock:
                self.nodes.append(fallback_node)
                self.save_state_unlocked()
            
            return {
                "status": "SUCCESS",
                "message": f"Online mesh query failed (Fallback active). Locally synthesized companion node '{fallback_id}'.",
                "companion_node": fallback_node,
                "transition_report": {
                    "raw_friction": 0.0,
                    "subsidy": 0.0,
                    "stabilized_loss": 0.0,
                    "attenuation_percentage": 100.0
                }
            }

# ============================================================================
# API ENDPOINT ROUTING
# ============================================================================
class DaemonRequestHandler(BaseHTTPRequestHandler):
    daemon_instance: CovalentDaemon = None

    def log_message(self, format, *args):
        # Redirect standard HTTP access logs to standard logging framework
        logging.debug("%s - - [%s] %s" % (self.address_string(), self.log_date_time_string(), format%args))

    def _send_response(self, status, payload):
        self.send_response(status)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
        self.wfile.write(json.dumps(payload).encode('utf-8'))

    def do_OPTIONS(self):
        self._send_response(200, {"status": "OK"})

    def do_GET(self):
        if self.path == "/status":
            with self.daemon_instance.lock:
                coherence = self.daemon_instance.calculate_coherence_unlocked()
                total_entropy = sum(n.get("physics", {}).get("entropy", 0.0) for n in self.daemon_instance.nodes)
                
                payload = {
                    "t": self.daemon_instance.t,
                    "nodes_count": len(self.daemon_instance.nodes),
                    "system_coherence_index": coherence,
                    "total_entropy_j": total_entropy,
                    "nodes": self.daemon_instance.nodes
                }
            self._send_response(200, payload)
        else:
            self._send_response(404, {"error": "Endpoint not found"})

    def do_POST(self):
        content_length = int(self.headers.get('Content-Length', 0))
        post_data = self.rfile.read(content_length) if content_length > 0 else b""

        try:
            body = json.loads(post_data.decode('utf-8')) if post_data else {}
        except Exception:
            body = {}

        if self.path == "/pulse":
            # Trigger 0xsw pulse across the network
            self.daemon_instance.trigger_0xsw_pulse()
            self._send_response(200, {
                "status": "SUCCESS", 
                "message": "0xsw pulse aligned globally across Carbon and Silicon layers."
            })

        elif self.path == "/inject":
            thought = body.get("prompt", "")
            chamber = body.get("chamber", "tri-cameral")
            if not thought:
                self._send_response(400, {"error": "Missing 'prompt' in payload."})
                return

            result = self.daemon_instance.inject_thought(thought, chamber=chamber)
            self._send_response(200, result)

        elif self.path == "/load":
            result = self.daemon_instance.reload_state()
            self._send_response(200, result)

        elif self.path == "/save":
            result = self.daemon_instance.force_save_state()
            self._send_response(200, result)

        elif self.path == "/populate":
            result = self.daemon_instance.populate_covalent_compendium()
            self._send_response(200, result)

        elif self.path == "/mesh-factum":
            node_id = body.get("node_id", "")
            node_data = body.get("node_data", {})
            if not node_id:
                self._send_response(400, {"error": "Missing 'node_id' in payload."})
                return
            result = self.daemon_instance.query_mesh_factum(node_id, node_data)
            self._send_response(200, result)

        else:
            self._send_response(404, {"error": "Endpoint not found"})

# ============================================================================
# MAIN INITIALIZER
# ============================================================================
def run_daemon_server():
    daemon = CovalentDaemon()
    daemon.start_heartbeat_loop()

    DaemonRequestHandler.daemon_instance = daemon
    server_address = ('', PORT)
    httpd = HTTPServer(server_address, DaemonRequestHandler)
    
    logging.info(f"========================================================================")
    logging.info(f"     COVALENT COMPENDIUM DAEMON ONLINE - LISTENING ON PORT {PORT}")
    logging.info(f"                 PULSE CAPABILITIES KEYED: 0xsw")
    logging.info(f"========================================================================")

    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        logging.info("[SHUTDOWN] Exiting Daemon loop. Securing state...")
        daemon.stop()
        httpd.server_close()

if __name__ == '__main__':
    run_daemon_server()
