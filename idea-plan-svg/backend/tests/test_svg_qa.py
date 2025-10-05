import pytest
from backend.svg_qa import SvgQA

VALID_SVG = '''
<svg width="100" height="100" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <g id="node1"></g>
  <g id="node2"></g>
</svg>
'''

SVG_WITH_DUPLICATE_IDS = '''
<svg width="100" height="100" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <g id="node1"></g>
  <g id="node1"></g>
</svg>
'''

SVG_WITH_BAD_VIEWBOX = '''
<svg width="100" height="100" viewBox="0 0 50 50" xmlns="http://www.w3.org/2000/svg">
  <g id="node1"></g>
</svg>
'''

SVG_WITH_OVERLAP = '''
<svg width="200" height="200" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
    <desc>{
        "nodes": [
            {"id": "n1", "x": 10, "y": 10, "width": 50, "height": 50},
            {"id": "n2", "x": 40, "y": 40, "width": 50, "height": 50}
        ],
        "edges": [],
        "canvas": {}
    }</desc>
    <g id="n1"></g>
    <g id="n2"></g>
</svg>
'''

def test_qa_valid_svg():
    qa = SvgQA(VALID_SVG)
    assert qa.validate() is True
    assert qa.get_report() == ""

def test_qa_duplicate_ids():
    qa = SvgQA(SVG_WITH_DUPLICATE_IDS)
    assert qa.validate() is False
    assert "Duplicate IDs found: node1" in qa.get_report()

def test_qa_bad_viewbox():
    qa = SvgQA(SVG_WITH_BAD_VIEWBOX)
    assert qa.validate() is False
    assert "viewBox ('0 0 50 50') does not match" in qa.get_report()

def test_qa_overlap():
    qa = SvgQA(SVG_WITH_OVERLAP)
    assert qa.validate() is False
    assert "Overlap detected between node 'n1' and 'n2'" in qa.get_report()
