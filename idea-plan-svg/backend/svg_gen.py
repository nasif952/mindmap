import json
from typing import Dict, Any, List

from .schemas import UnderstandSchema, PlanSchema

PIPELINE_VERSION = "0.1.0"

def escape_text(text: str) -> str:
    return text.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')

def render_svg_a(understand_json: UnderstandSchema, layout: Dict[str, Any], meta: Dict[str, Any]) -> str:
    canvas = layout.get('canvas', {'width': 1200, 'height': 800})
    width, height = canvas.get('width'), canvas.get('height')
    nodes, edges = layout.get('nodes', []), layout.get('edges', [])

    node_map = {node['id']: node for node in nodes}

    svg_elements = []

    svg_elements.append("""
    <style>
        .node-rect { fill: #f0f0f0; stroke: #333; stroke-width: 1.5; }
        .node-text { font-family: sans-serif; font-size: 12px; white-space: pre-wrap; }
        .edge-path { fill: none; stroke: #666; stroke-width: 2; marker-end: url(#arrowhead); }
        #arrowhead path { fill: #666; }
    </style>
    """)

    svg_elements.append("""
    <defs>
        <marker id="arrowhead" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="strokeWidth" markerWidth="8" markerHeight="6" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" />
        </marker>
    </defs>
    """)

    for edge in edges:
        points = edge.get('points', [])
        if not points: continue
        path_d = f"M {points[0]['x']} {points[0]['y']}" + "".join([f" L {p['x']} {p['y']}" for p in points[1:]])
        svg_elements.append(f'<path class="edge-path" d="{path_d}" />')

    for node in nodes:
        x, y, w, h = node.get('x', 0), node.get('y', 0), node.get('width', 100), node.get('height', 50)
        node_id = node['id']
        node_label = escape_text(node.get('label', ''))
        svg_elements.append(f'<g id="{node_id}" transform="translate({x}, {y})">')
        svg_elements.append(f'<rect class="node-rect" width="{w}" height="{h}" rx="5" />')
        # Using foreignObject for better text wrapping
        svg_elements.append(f'<foreignObject x="5" y="5" width="{w - 10}" height="{h - 10}">')
        svg_elements.append(f'<div xmlns="http://www.w3.org/1999/xhtml" style="font-family: sans-serif; font-size: 12px; height:100%; width:100%; word-wrap: break-word;">{node_label}</div>')
        svg_elements.append(f'</foreignObject>')
        svg_elements.append('</g>')

    desc_content = json.dumps({"nodes": nodes, "edges": edges, "canvas": canvas})
    svg_elements.append(f'<desc>{escape_text(desc_content)}</desc>')

    svg_content = "\n".join(svg_elements)
    return f"""<svg width="{width}" height="{height}" viewBox="0 0 {width} {height}" 
         xmlns="http://www.w3.org/2000/svg" 
         data-idea-id="{understand_json.provenance.idea_id}" 
         data-pipeline-version="{PIPELINE_VERSION}" 
         data-source="SVG-A: Idea Understanding">
        {svg_content}
    </svg>"""

def render_svg_b(plan_json: PlanSchema, layout: Dict[str, Any], meta: Dict[str, Any]) -> str:
    canvas = layout.get('canvas', {'width': 1200, 'height': 1000})
    width, height = canvas.get('width'), canvas.get('height')
    lanes = layout.get('lanes', [])  # Changed from 'children' to 'lanes'
    
    print(f"🔍 SVG_GEN: Canvas: {canvas}")
    print(f"🔍 SVG_GEN: Found {len(lanes)} lanes")
    for i, lane in enumerate(lanes):
        print(f"🔍 SVG_GEN: Lane {i}: {lane}")

    svg_elements = []

    svg_elements.append("""
    <style>
        .lane { fill: #fafafa; stroke: #ccc; }
        .lane-title { font-family: sans-serif; font-weight: bold; font-size: 16px; }
        .task-card { fill: #fff; stroke: #999; stroke-width: 1; }
        .task-title { font-family: sans-serif; font-weight: bold; font-size: 14px; }
        .task-body { font-family: sans-serif; font-size: 11px; }
    </style>
    """)

    for lane in lanes:
        x, y, w, h = lane.get('x', 0), lane.get('y', 0), lane.get('w', 200), lane.get('h', height)
        lane_id = lane.get('task_id', f'lane-{len(svg_elements)}')
        lane_title = escape_text(lane.get('title', ''))
        svg_elements.append(f'<g id="{lane_id}" transform="translate({x}, {y})">')
        svg_elements.append(f'<rect class="lane" width="{w}" height="{h}" />')
        svg_elements.append(f'<text class="lane-title" x="10" y="25">{lane_title}</text>')
        
        for task_node in lane.get('subtasks', []):
            tx, ty, tw, th = task_node.get('x', 0), task_node.get('y', 0), task_node.get('w', 180), task_node.get('h', 100)
            task_id = task_node.get('id', f'subtask-{len(svg_elements)}')
            task_title = escape_text(task_node.get('title', ''))
            svg_elements.append(f'<g id="{task_id}" transform="translate({tx}, {ty})">')
            svg_elements.append(f'<rect class="task-card" width="{tw}" height="{th}" rx="3" />')
            svg_elements.append(f'<foreignObject x="5" y="5" width="{tw - 10}" height="{th - 10}">')
            svg_elements.append(f'<div xmlns="http://www.w3.org/1999/xhtml" style="font-family: sans-serif; font-size: 12px; height:100%; width:100%; word-wrap: break-word;"><b>{task_title}</b></div>')
            svg_elements.append(f'</foreignObject>')
            svg_elements.append('</g>')

        svg_elements.append('</g>')

    desc_content = json.dumps({"lanes": lanes, "canvas": canvas})
    svg_elements.append(f'<desc>{escape_text(desc_content)}</desc>')

    svg_content = "\n".join(svg_elements)
    return f"""<svg width="{width}" height="{height}" viewBox="0 0 {width} {height}" 
         xmlns="http://www.w3.org/2000/svg" 
         data-idea-id="{plan_json.provenance.idea_id}" 
         data-pipeline-version="{PIPELINE_VERSION}" 
         data-source="SVG-B: Plan & Tasks">
        {svg_content}
    </svg>"""
