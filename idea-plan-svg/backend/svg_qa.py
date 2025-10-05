import json
from lxml import etree
from typing import List, Dict, Tuple

from .llm_client import llm_client

class SvgQA:
    def __init__(self, svg_text: str):
        self.svg_text = svg_text
        self.errors = []
        try:
            # Use lxml's robust parser
            parser = etree.XMLParser(recover=True)
            self.root = etree.fromstring(svg_text.encode('utf-8'), parser=parser)
            self.ns = {'svg': 'http://www.w3.org/2000/svg'}
        except etree.XMLSyntaxError as e:
            self.root = None
            self.errors.append(f"XMLSyntaxError: {e}")

    def validate(self) -> bool:
        if self.root is None:
            return False

        self._check_viewbox_and_dimensions()
        self._check_unique_ids()
        self._check_overlaps_from_desc()
        # Text overflow and off-canvas arrows are harder and for a v2

        return not self.errors

    def _check_viewbox_and_dimensions(self):
        width = self.root.get('width')
        height = self.root.get('height')
        viewBox = self.root.get('viewBox')
        if not all([width, height, viewBox]):
            self.errors.append("Missing width, height, or viewBox attribute on root <svg> element.")
        elif viewBox != f"0 0 {width} {height}":
            self.errors.append(f"viewBox ('{viewBox}') does not match width/height ('{width}'/'{height}').")

    def _check_unique_ids(self):
        ids = self.root.xpath('//@id')
        if len(ids) != len(set(ids)):
            seen = set()
            duplicates = {x for x in ids if x in seen or seen.add(x)}
            self.errors.append(f"Duplicate IDs found: {', '.join(duplicates)}")

    def _check_overlaps_from_desc(self):
        desc_element = self.root.find('svg:desc', self.ns)
        if desc_element is None or not desc_element.text:
            return # Cannot check overlaps without <desc> geometry

        try:
            geometry = json.loads(desc_element.text)
            nodes = geometry.get('nodes', [])
            if not nodes:
                # Handle plan layout (lanes with children)
                lanes = geometry.get('lanes', [])
                for lane in lanes:
                    nodes.extend(lane.get('children', []))

            if not nodes: return

            # Simple AABB overlap check
            for i in range(len(nodes)):
                for j in range(i + 1, len(nodes)):
                    n1 = nodes[i]
                    n2 = nodes[j]
                    if not (n1['x'] + n1['width'] < n2['x'] or \
                            n2['x'] + n2['width'] < n1['x'] or \
                            n1['y'] + n1['height'] < n2['y'] or \
                            n2['y'] + n2['height'] < n1['y']):
                        self.errors.append(f"Overlap detected between node '{n1.get('id')}' and '{n2.get('id')}'.")
        except (json.JSONDecodeError, KeyError) as e:
            self.errors.append(f"Could not parse geometry from <desc> tag: {e}")

    def get_report(self) -> str:
        return "\n".join(self.errors)

    def attempt_fix(self) -> str:
        # Code-based fixes would go here. For now, we just use the LLM.
        # Example: fix viewBox
        if any("viewBox" in e for e in self.errors):
            width = self.root.get('width')
            height = self.root.get('height')
            if width and height:
                self.root.set('viewBox', f"0 0 {width} {height}")
                return etree.tostring(self.root).decode('utf-8')

        # If code fixes are not enough, call LLM
        if self.errors:
            print("Attempting LLM-based SVG fix...")
            return llm_client.fix_svg(self.svg_text, self.get_report())
        
        return self.svg_text

def run_qa_and_fix(svg_text: str) -> Tuple[str, str, bool]:
    """Runs QA, attempts fixes, and returns final SVG, report, and pass/fail status."""
    qa = SvgQA(svg_text)
    if qa.validate():
        return svg_text, "Clean", True

    # Attempt code/LLM fix
    fixed_svg_text = qa.attempt_fix()
    
    # Re-validate the fixed SVG
    final_qa = SvgQA(fixed_svg_text)
    if final_qa.validate():
        return fixed_svg_text, "Fixed", True
    else:
        return fixed_svg_text, f"Failed QA after fix attempt:\n{final_qa.get_report()}", False
