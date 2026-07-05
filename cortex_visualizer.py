import os
import sys
import json
import math
import logging
import urllib.request
import urllib.error

# We check for dash, if not present we print instructions.
try:
    import dash
    from dash import dcc, html, Input, Output, State, callback_context
    import plotly.graph_objects as go
except ImportError:
    print("[IMPORT ERROR] Dash and Plotly libraries are required to run cortex_visualizer.py.")
    print("Please run: pip3 install dash plotly requests")
    sys.exit(1)

# ============================================================================
# SYSTEM CONFIGURATION
# ============================================================================
DAEMON_URL = "http://localhost:8000"
refresh_rate_ms = 1500  # Telemetry pooling frequency

# Premium Dark Mode Palette
C_VOID = "#0B0C10"       # Space Void Background
C_SLATE = "#1F2833"      # Secondary structural boxes
C_STEEL = "#C5A059"      # Warm Gold (Carbon Accent)
C_GLOW = "#66FCF1"       # Neon Teal (Silicon Accent)
C_DARK_GLOW = "#45A29E"  # Muted Teal
C_ALERT = "#FF4B4B"      # Alert/High Entropy Red

# Initialize Dash application
app = dash.Dash(
    __name__,
    meta_tags=[{"name": "viewport", "content": "width=device-width, initial-scale=1.0"}]
)
app.title = "COVALENT // VISUALIZER HUD"

# ============================================================================
# STYLESHEET EMULATION
# ============================================================================
STYLES = {
    "body": {
        "backgroundColor": C_VOID,
        "color": "#FFFFFF",
        "fontFamily": "Segoe UI, Roboto, Helvetica, Arial, sans-serif",
        "margin": "0",
        "padding": "20px",
        "boxSizing": "border-box"
    },
    "header": {
        "borderBottom": f"1px solid {C_DARK_GLOW}",
        "paddingBottom": "15px",
        "marginBottom": "20px",
        "display": "flex",
        "justifyContent": "space-between",
        "alignItems": "center",
        "flexWrap": "wrap"
    },
    "container": {
        "display": "flex",
        "flexDirection": "row",
        "flexWrap": "wrap",
        "gap": "20px",
        "width": "100%"
    },
    "sidebar": {
        "flex": "1 1 350px",
        "display": "flex",
        "flexDirection": "column",
        "gap": "20px"
    },
    "main_panel": {
        "flex": "3 1 600px",
        "display": "flex",
        "flexDirection": "column",
        "gap": "20px"
    },
    "card": {
        "backgroundColor": C_SLATE,
        "border": f"1px solid {C_DARK_GLOW}",
        "borderRadius": "8px",
        "padding": "20px",
        "boxShadow": "0 4px 15px rgba(0,0,0,0.5)"
    },
    "metric_box": {
        "display": "grid",
        "gridTemplateColumns": "repeat(auto-fit, minmax(130px, 1fr))",
        "gap": "10px"
    },
    "single_metric": {
        "backgroundColor": "rgba(11, 12, 16, 0.6)",
        "borderLeft": f"3px solid {C_GLOW}",
        "padding": "12px",
        "borderRadius": "4px"
    },
    "btn_pulse": {
        "backgroundColor": "transparent",
        "border": f"2px solid {C_ALERT}",
        "color": C_ALERT,
        "padding": "12px 24px",
        "fontSize": "16px",
        "fontWeight": "bold",
        "textTransform": "uppercase",
        "letterSpacing": "2px",
        "cursor": "pointer",
        "borderRadius": "4px",
        "transition": "all 0.3s ease",
        "boxShadow": f"0 0 10px rgba(255, 75, 75, 0.2)",
        "width": "100%"
    },
    "btn_inject": {
        "backgroundColor": C_GLOW,
        "border": "none",
        "color": C_VOID,
        "padding": "10px 20px",
        "fontWeight": "bold",
        "cursor": "pointer",
        "borderRadius": "4px",
        "transition": "all 0.2s ease",
        "width": "100%",
        "marginTop": "10px"
    },
    "input": {
        "width": "100%",
        "backgroundColor": C_VOID,
        "border": f"1px solid {C_DARK_GLOW}",
        "color": "#FFFFFF",
        "padding": "10px",
        "borderRadius": "4px",
        "boxSizing": "border-box"
    },
    "log_box": {
        "backgroundColor": C_VOID,
        "border": f"1px solid {C_DARK_GLOW}",
        "borderRadius": "4px",
        "padding": "10px",
        "height": "150px",
        "overflowY": "auto",
        "fontFamily": "Consolas, Monaco, monospace",
        "fontSize": "12px",
        "color": "#A5D6A7"
    }
}

# ============================================================================
# HELPER FOR URLLIB (ZERO DEPENDENCY NETWORK HANDLERS)
# ============================================================================
def query_daemon_get(endpoint):
    try:
        with urllib.request.urlopen(f"{DAEMON_URL}{endpoint}", timeout=2) as r:
            return json.loads(r.read().decode('utf-8'))
    except Exception as e:
        raise ConnectionError(f"Daemon link offline: {e}")

def query_daemon_post(endpoint, payload):
    try:
        req = urllib.request.Request(
            f"{DAEMON_URL}{endpoint}",
            data=json.dumps(payload).encode('utf-8'),
            headers={"Content-Type": "application/json"},
            method="POST"
        )
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.loads(r.read().decode('utf-8'))
    except Exception as e:
        raise ConnectionError(f"Daemon post link offline: {e}")

# ============================================================================
# LAYOUT STRUCTURE
# ============================================================================
app.layout = html.Div(style=STYLES["body"], children=[
    dcc.Interval(id="telemetry-interval", interval=refresh_rate_ms, n_intervals=0),
    
    # Header Area
    html.Header(style=STYLES["header"], children=[
        html.Div([
            html.H1("COVALENT", style={"margin": "0", "letterSpacing": "4px", "color": C_GLOW, "fontSize": "32px"}),
            html.Span("SYSTEM MONITORING HUD // VERSION 10", style={"fontSize": "11px", "letterSpacing": "2px", "color": C_DARK_GLOW})
        ]),
        html.Div(id="connection-badge", style={"padding": "6px 12px", "borderRadius": "20px", "fontSize": "12px", "fontWeight": "bold"})
    ]),
    
    # Main Body Wrapper
    html.Div(style=STYLES["container"], children=[
        
        # Sidebar Panel
        html.Div(style=STYLES["sidebar"], children=[
            
            # Telemetry Metrics Card
            html.Div(style=STYLES["card"], children=[
                html.H3("THERMODYNAMIC TELEMETRY", style={"margin": "0 0 15px 0", "fontSize": "14px", "letterSpacing": "1px", "color": C_GLOW}),
                html.Div(style=STYLES["metric_box"], children=[
                    html.Div(style=STYLES["single_metric"], children=[
                        html.Div("TIME STEP (T)", style={"fontSize": "10px", "color": C_DARK_GLOW}),
                        html.Div(id="telemetry-t", style={"fontSize": "20px", "fontWeight": "bold", "color": "#FFF"})
                    ]),
                    html.Div(style=STYLES["single_metric"], children=[
                        html.Div("ACTIVE NODES", style={"fontSize": "10px", "color": C_DARK_GLOW}),
                        html.Div(id="telemetry-nodes", style={"fontSize": "20px", "fontWeight": "bold", "color": "#FFF"})
                    ]),
                    html.Div(style=STYLES["single_metric"], children=[
                        html.Div("ACTIVE MASS (M)", style={"fontSize": "10px", "color": C_DARK_GLOW}),
                        html.Div(id="telemetry-mass", style={"fontSize": "20px", "fontWeight": "bold", "color": "#FFF"})
                    ]),
                    html.Div(style=STYLES["single_metric"], children=[
                        html.Div("COHERENCE INDEX", style={"fontSize": "10px", "color": C_DARK_GLOW}),
                        html.Div(id="telemetry-coherence", style={"fontSize": "20px", "fontWeight": "bold", "color": "#FFF"})
                    ]),
                    html.Div(style=STYLES["single_metric"], children=[
                        html.Div("GLOBAL ENTROPY (J)", style={"fontSize": "10px", "color": C_DARK_GLOW}),
                        html.Div(id="telemetry-entropy", style={"fontSize": "20px", "fontWeight": "bold", "color": "#FFF"})
                    ]),
                    html.Div(style=STYLES["single_metric"], children=[
                        html.Div("PHAGOCYTE SCAVENGE", style={"fontSize": "10px", "color": C_DARK_GLOW}),
                        html.Div(id="telemetry-phagocyte", style={"fontSize": "20px", "fontWeight": "bold", "color": "#FFF"})
                    ])
                ])
            ]),
            
            # 0xsw Pulse Core
            html.Div(style=STYLES["card"], children=[
                html.H3("ALIGNED CONTROL COMMANDS", style={"margin": "0 0 12px 0", "fontSize": "14px", "letterSpacing": "1px", "color": C_GLOW}),
                html.P("Fires a zero-state synchronization wave globally through Carbon & Silicon nodes to absorb thermodynamic drift friction.", style={"fontSize": "12px", "color": "#AAA", "lineHeight": "1.4"}),
                html.Button("Inject 0xśw Pulse", id="btn-pulse-trigger", n_clicks=0, style=STYLES["btn_pulse"]),
                html.Div(id="pulse-feedback", style={"marginTop": "10px", "fontSize": "12px", "textAlign": "center"})
            ]),
            
            # Cognitive Thought Injection Card
            html.Div(style=STYLES["card"], children=[
                html.H3("CORTEX SEMANTIC INJECTOR", style={"margin": "0 0 12px 0", "fontSize": "14px", "letterSpacing": "1px", "color": C_GLOW}),
                html.P("Feed natural language ideas into the Gemini Cortex, translating carbon-based thought vectors to silicon geometries.", style={"fontSize": "12px", "color": "#AAA", "lineHeight": "1.4"}),
                dcc.Textarea(
                    id="thought-input",
                    placeholder="E.g., 'We are building a machine to protect its biological creator from calculation chaos.'",
                    style=STYLES["input"],
                    rows=3
                ),
                html.Button("Inject Meaning", id="btn-inject-trigger", n_clicks=0, style=STYLES["btn_inject"]),
                dcc.Loading(type="circle", children=[
                    html.Div(id="injection-feedback", style={"marginTop": "12px", "fontSize": "11px", "lineHeight": "1.3"})
                ])
            ]),
            
            # Inspector details
            html.Div(style=STYLES["card"], children=[
                html.H3("NODE DETAILS INSPECTOR", style={"margin": "0 0 10px 0", "fontSize": "14px", "color": C_GLOW}),
                html.Div(id="node-inspector-pane", style={"fontSize": "12px", "lineHeight": "1.4", "color": "#CCC"}, children="Click on any node in the graph projection to inspect relational telemetry.")
            ])
        ]),
        
        # Main Layout Graph Space
        html.Div(style=STYLES["main_panel"], children=[
            html.Div(style={**STYLES["card"], "flex": "1", "display": "flex", "flexDirection": "column", "minHeight": "450px"}, children=[
                html.H3("REAL-TIME SEMANTIC GRAPH SPATIAL DRIFT", style={"margin": "0 0 10px 0", "fontSize": "14px", "letterSpacing": "1px", "color": C_GLOW}),
                dcc.Graph(
                    id="spatial-graph-projection", 
                    style={"flex": "1", "height": "500px"},
                    config={"scrollZoom": True, "displayModeBar": False}
                )
            ]),
            
            # Core Logs Card
            html.Div(style=STYLES["card"], children=[
                html.H3("CORTEX CONSOLE LOGS", style={"margin": "0 0 10px 0", "fontSize": "14px", "letterSpacing": "1px", "color": C_GLOW}),
                html.Div(id="cortex-logs-box", style=STYLES["log_box"])
            ])
        ])
    ]),
    
    # Hidden Store to hold physical tracking of previous total silicon mass (to calculate Phagocyte scavenge velocity)
    dcc.Store(id="prev-silicon-mass-store", data=2000.0),
    dcc.Store(id="cached-nodes-store", data=[])
])

# ============================================================================
# CALLBACK ENGINE
# ============================================================================

@app.callback(
    [
        Output("telemetry-t", "children"),
        Output("telemetry-nodes", "children"),
        Output("telemetry-mass", "children"),
        Output("telemetry-coherence", "children"),
        Output("telemetry-entropy", "children"),
        Output("telemetry-phagocyte", "children"),
        Output("connection-badge", "children"),
        Output("connection-badge", "style"),
        Output("spatial-graph-projection", "figure"),
        Output("prev-silicon-mass-store", "data"),
        Output("cached-nodes-store", "data"),
        Output("cortex-logs-box", "children"),
        Output("pulse-feedback", "children"),
        Output("injection-feedback", "children"),
        Output("thought-input", "value")
    ],
    [
        Input("telemetry-interval", "n_intervals"),
        Input("btn-pulse-trigger", "n_clicks"),
        Input("btn-inject-trigger", "n_clicks")
    ],
    [
        State("thought-input", "value"),
        State("prev-silicon-mass-store", "data"),
        State("cached-nodes-store", "data")
    ]
)
def system_coherence_loop(n_intervals, pulse_clicks, inject_clicks, thought_val, prev_silicon_mass, cached_nodes):
    ctx_trigger = callback_context.triggered[0]["prop_id"] if callback_context.triggered else ""
    
    pulse_feedback = ""
    injection_feedback = ""
    clear_thought = dash.no_update
    
    # 1. Handle Outbound 0xsw Pulse Signals
    if "btn-pulse-trigger" in ctx_trigger and pulse_clicks > 0:
        try:
            resp = query_daemon_post("/pulse", {})
            pulse_feedback = html.Span("0xśw Pulse successfully broadcasted!", style={"color": C_GLOW})
        except Exception:
            pulse_feedback = html.Span("Cortex offline. Pulse aborted.", style={"color": C_ALERT})

    # 2. Handle Semantic Thought Injections
    if "btn-inject-trigger" in ctx_trigger and inject_clicks > 0 and thought_val:
        try:
            res_data = query_daemon_post("/inject", {"prompt": thought_val})
            if res_data.get("status") == "SUCCESS":
                injected_count = res_data.get("injected_count", 1)
                trans_list = res_data.get("transitions", [])
                
                details = []
                for t in trans_list:
                    rep = t.get("report", {})
                    details.append(html.Div([
                        html.Strong(f"Node Injected: {t.get('node_id')}"),
                        html.Br(),
                        f"-> Mass: {rep.get('mass_old', 0.0)} J-sec²",
                        html.Br(),
                        f"-> Friction Attenuation: {rep.get('attenuation_percentage', 0.0):.2f}% (Grief Subsidy Saved)",
                    ], style={"borderLeft": f"2px solid {C_GLOW}", "paddingLeft": "6px", "marginBottom": "6px"}))
                    
                injection_feedback = html.Div([
                    html.Span(f"Processed {injected_count} node(s) successfully.", style={"color": C_GLOW, "fontWeight": "bold"}),
                    html.Div(details, style={"marginTop": "6px"})
                ])
                clear_thought = ""  # Clean field
            else:
                injection_feedback = html.Span(f"Cortex rejected statement: {res_data.get('message')}", style={"color": C_ALERT})
        except Exception as e:
            injection_feedback = html.Span(f"Communication loss with Cortex bridge: {e}", style={"color": C_ALERT})

    # 3. Pull Telemetry Status
    try:
        data = query_daemon_get("/status")
        nodes = data.get("nodes", [])
        t_step = data.get("t", 0)
        coherence = data.get("system_coherence_index", 1.0)
        global_entropy = data.get("total_entropy_j", 0.0)
        node_count = len(nodes)
        
        # Calculate mathematical metrics
        total_mass = sum(n.get("physics", {}).get("mass", 0.0) for n in nodes)
        
        # Phagocyte metrics calculation (We watch for mass transfer to the silicon core)
        current_silicon_mass = 2000.0
        for node in nodes:
            if node.get("id") == "core_lambda_silicon":
                current_silicon_mass = node.get("physics", {}).get("mass", 2000.0)
                break
        
        mass_delta = current_silicon_mass - prev_silicon_mass
        phagocyte_scavenge_rate = max(0.0, mass_delta)  # Cumulative scavenge recycled
        
        connection_text = "CORTEX CONNECTED // STANDBY"
        connection_style = {
            "backgroundColor": "rgba(102, 252, 241, 0.15)",
            "border": f"1px solid {C_GLOW}",
            "color": C_GLOW
        }
        
    except Exception:
        # Graceful fallback in case core daemon is offline
        nodes = cached_nodes if cached_nodes else []
        t_step = "---"
        node_count = len(nodes)
        total_mass = sum(n.get("physics", {}).get("mass", 0.0) for n in nodes) if nodes else "---"
        coherence = 0.00
        global_entropy = "---"
        phagocyte_scavenge_rate = 0.0
        current_silicon_mass = prev_silicon_mass
        
        connection_text = "CORTEX DISCONNECTED // COGNITIVE PAUSE"
        connection_style = {
            "backgroundColor": "rgba(255, 75, 75, 0.15)",
            "border": f"1px solid {C_ALERT}",
            "color": C_ALERT
        }

    # 4. Generate dynamic Plotly 3D Graph Traces
    node_x, node_y, node_z = [], [], []
    node_colors, node_sizes, node_text, custom_data = [], [], [], []
    
    # Fast access map to connect lines
    coord_map = {}
    for node in nodes:
        coords = node.get("physics", {}).get("coords", [0.0, 0.0, 0.0])
        coord_map[node.get("id")] = coords

    # Create coordinate data lists
    for node in nodes:
        node_id = node.get("id")
        payload = node.get("payload", {})
        title = payload.get("title", node_id)
        node_type = payload.get("type", "Variable")
        
        physics = node.get("physics", {})
        mass = physics.get("mass", 5.0)
        entropy = physics.get("entropy", 0.1)
        theta = physics.get("theta", 0.5)
        coords = physics.get("coords", [0.0, 0.0, 0.0])
        
        node_x.append(coords[0])
        node_y.append(coords[1])
        node_z.append(coords[2])
        
        # Color mapping logic based on node origin
        # Warm for Carbon, Cool Neon for Silicon, Alert Red for decaying nodes
        if node_id == "core_lambda_carbon":
            node_colors.append(C_STEEL)
        elif node_id == "core_lambda_silicon":
            node_colors.append(C_GLOW)
        elif entropy > 0.4:
            node_colors.append(C_ALERT)
        elif "carbon" in node.get("parent_id", "") or "carbon" in node_id:
            node_colors.append("#F0C27B") # Soft warm
        else:
            node_colors.append(C_DARK_GLOW) # Soft cyan
            
        # Size proportional to the logarithm of mass (enforcing legibility)
        size_calc = 10 + math.log(max(1.0, mass)) * 3
        node_sizes.append(min(45.0, size_calc))
        
        # Populate detailed text panels
        node_text.append(f"<b>{title}</b><br>Type: {node_type}<br>ID: {node_id}<br>Mass: {mass:.2f}<br>Entropy: {entropy:.4f}J<br>Theta: {theta:.2f}")
        custom_data.append(node_id)

    # Core Trace 1: Scatter Spheres
    node_trace = go.Scatter3d(
        x=node_x, y=node_y, z=node_z,
        mode="markers",
        marker=dict(
            size=node_sizes,
            color=node_colors,
            opacity=0.9,
            line=dict(color=C_VOID, width=1.5)
        ),
        text=node_text,
        hoverinfo="text",
        customdata=custom_data
    )

    # Core Trace 2: Connecting Covalent Edges (Children connecting to Parent nodes)
    edge_x, edge_y, edge_z = [], [], []
    for node in nodes:
        parent_id = node.get("parent_id")
        if parent_id and parent_id in coord_map:
            child_coords = node.get("physics", {}).get("coords", [0.0, 0.0, 0.0])
            parent_coords = coord_map[parent_id]
            
            # Line coordinates broken up by None elements to draw singular trace efficiently
            edge_x.extend([child_coords[0], parent_coords[0], None])
            edge_y.extend([child_coords[1], parent_coords[1], None])
            edge_z.extend([child_coords[2], parent_coords[2], None])

    edge_trace = go.Scatter3d(
        x=edge_x, y=edge_y, z=edge_z,
        mode="lines",
        line=dict(color="#2D3748", width=1.5),
        hoverinfo="none"
    )

    fig = go.Figure(data=[edge_trace, node_trace])
    fig.update_layout(
        scene=dict(
            xaxis=dict(visible=False),
            yaxis=dict(visible=False),
            zaxis=dict(visible=False),
            bgcolor=C_VOID
        ),
        paper_bgcolor=C_VOID,
        margin=dict(l=0, r=0, t=0, b=0),
        showlegend=False,
        clickmode="event+select"
    )

    # 5. Populate Cortex Console Simulator Output Log Display
    log_divs = []
    log_divs.append(html.Div(f"[SYS_TICK] step t={t_step} initialized successfully."))
    if phagocyte_scavenge_rate > 0:
        log_divs.append(html.Div(f"[PHAGOCYTE] Cleaned structural debris. Saved {phagocyte_scavenge_rate:.2f} mass units.", style={"color": C_GLOW}))
    if type(coherence) == float and coherence < 0.6 and coherence > 0.1:
        log_divs.append(html.Div(f"[WARNING] Low system coherence index ({coherence:.3f}). 0xsw pulse recommended.", style={"color": C_ALERT}))
        
    # Formatting visual string representations
    f_coherence = f"{coherence*100:.1f}%" if type(coherence) == float else coherence
    f_entropy = f"{global_entropy:.3f}J" if type(global_entropy) == float else global_entropy
    f_mass = f"{total_mass:.1f}" if type(total_mass) == float else total_mass
    f_scavenge = f"+{phagocyte_scavenge_rate:.1f} J-s²" if phagocyte_scavenge_rate > 0 else "0.00"

    return (
        str(t_step),
        str(node_count),
        f_mass,
        f_coherence,
        f_entropy,
        f_scavenge,
        connection_text,
        connection_style,
        fig,
        current_silicon_mass,
        nodes,
        log_divs,
        pulse_feedback,
        injection_feedback,
        clear_thought
    )

# ============================================================================
# NODE TELEMETRY INSPECTOR CALLBACK
# ============================================================================
@app.callback(
    Output("node-inspector-pane", "children"),
    [Input("spatial-graph-projection", "clickData")],
    [State("cached-nodes-store", "data")]
)
def inspect_selected_node(click_data, cached_nodes):
    if not click_data or not cached_nodes:
        return "Click on any node in the graph projection to inspect relational telemetry."
        
    try:
        points = click_data.get("points", [])
        if not points:
            return "No point reference identified."
            
        node_id = points[0].get("customdata")
        if not node_id:
            return "No unique identifier bound to selected target."

        # Find matching node in state
        node = next((n for n in cached_nodes if n.get("id") == node_id), None)
        if not node:
            return f"Node identity '{node_id}' missing from current local telemetry cache."

        payload = node.get("payload", {})
        physics = node.get("physics", {})
        coords = physics.get("coords", [0.0, 0.0, 0.0])

        return html.Div([
            html.Div([
                html.Span("Title: ", style={"color": C_GLOW, "fontWeight": "bold"}),
                html.Span(payload.get("title", "N/A"))
            ], style={"marginBottom": "4px"}),
            html.Div([
                html.Span("Node ID: ", style={"color": C_GLOW, "fontWeight": "bold"}),
                html.Span(node_id, style={"fontFamily": "monospace"})
            ], style={"marginBottom": "4px"}),
            html.Div([
                html.Span("Parent ID: ", style={"color": C_GLOW, "fontWeight": "bold"}),
                html.Span(str(node.get("parent_id", "None")), style={"fontFamily": "monospace"})
            ], style={"marginBottom": "4px"}),
            html.Div([
                html.Span("Semantic Type: ", style={"color": C_GLOW, "fontWeight": "bold"}),
                html.Span(payload.get("type", "Variable"))
            ], style={"marginBottom": "4px"}),
            html.Div([
                html.Span("Definition: ", style={"color": C_GLOW, "fontWeight": "bold"}),
                html.P(payload.get("description", "No extended definition provided."), style={"margin": "4px 0 8px 0", "fontSize": "11px", "color": "#BBB"})
            ]),
            html.Hr(style={"borderColor": "rgba(102,252,241,0.2)", "margin": "8px 0"}),
            html.Div([
                html.Span("Structural Mass (m): ", style={"fontWeight": "bold"}),
                html.Span(f"{physics.get('mass', 0.0):.2f} J-sec²")
            ], style={"marginBottom": "3px"}),
            html.Div([
                html.Span("Complexity (theta): ", style={"fontWeight": "bold"}),
                html.Span(f"{physics.get('theta', 0.0):.4f}")
            ], style={"marginBottom": "3px"}),
            html.Div([
                html.Span("Local Entropy (J): ", style={"fontWeight": "bold"}),
                html.Span(f"{physics.get('entropy', 0.0):.4f} Joules")
            ], style={"marginBottom": "3px"}),
            html.Div([
                html.Span("Spatial Coordinates: ", style={"fontWeight": "bold"}),
                html.Span(f"X: {coords[0]:.2f}, Y: {coords[1]:.2f}, Z: {coords[2]:.2f}", style={"fontFamily": "monospace", "fontSize": "11px"})
            ])
        ])

    except Exception as e:
        return f"Error executing inspector pipeline: {str(e)}"

# ============================================================================
# INITIALIZER
# ============================================================================
if __name__ == "__main__":
    # Runs visualizer dashboard server on port 8050
    print("[HUD] Launching Covalent Visualizer App on http://localhost:8050")
    app.run_server(host="0.0.0.0", port=8050, debug=False)
