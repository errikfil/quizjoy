"""Build the editable Pages-compatible DOCX from the documentation Markdown.
Run from any directory with Pandoc and python-docx installed.
"""
from pathlib import Path
import subprocess
from docx import Document
from docx.shared import Cm, Pt, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

DIR = Path(__file__).resolve().parent
OUTPUT = DIR / 'Quizjoy-Documentation.docx'
subprocess.run([
    'pandoc', str(DIR / 'Quizjoy-Documentation.md'), '--from', 'markdown',
    '--to', 'docx', '--standalone', '--number-sections',
    '--resource-path', str(DIR), '-o', str(OUTPUT)
], check=True)
doc = Document(OUTPUT)
for section in doc.sections:
    section.page_width = Cm(21)
    section.page_height = Cm(29.7)
    section.top_margin = Cm(1.9)
    section.bottom_margin = Cm(2)
    section.left_margin = Cm(1.8)
    section.right_margin = Cm(1.8)
    footer = section.footer.paragraphs[0]
    footer.alignment = 2
    run = footer.add_run('Quizjoy! · Τεχνική τεκμηρίωση — ')
    run.font.name = 'Arial'
    run.font.size = Pt(8)
    field = OxmlElement('w:fldSimple')
    field.set(qn('w:instr'), 'PAGE')
    footer._p.append(field)
for name in ['Normal', 'Body Text', 'First Paragraph']:
    if name in doc.styles:
        style = doc.styles[name]
        style.font.name = 'Arial'
        style.font.size = Pt(10.5)
        style.paragraph_format.line_spacing = 1.25
        style.paragraph_format.space_after = Pt(8)
for name, size in [('Title', 40), ('Subtitle', 19), ('Heading 1', 23), ('Heading 2', 14), ('Heading 3', 12)]:
    if name not in doc.styles:
        continue
    style = doc.styles[name]
    style.font.name = 'Arial'
    style.font.size = Pt(size)
    style.font.color.rgb = RGBColor.from_string('63289E')
    style.paragraph_format.keep_with_next = True
    if name == 'Heading 1':
        style.paragraph_format.page_break_before = True
for name in ['Source Code', 'Verbatim Char']:
    if name in doc.styles:
        doc.styles[name].font.name = 'Courier New'
        doc.styles[name].font.size = Pt(8)
doc.styles['Title'].paragraph_format.space_before = Pt(90)
doc.styles['Title'].paragraph_format.space_after = Pt(28)
doc.styles['Subtitle'].paragraph_format.space_after = Pt(24)
headings = [p for p in doc.paragraphs if p.style.name in ['Heading 1', 'Heading 2']]
first = headings[0]
meta = first.insert_paragraph_before('Repository: errikfil/thesis · Application commit: fd5fe90\nΕπεξεργάσιμη έκδοση για Apple Pages / Microsoft Word.')
meta.paragraph_format.space_before = Pt(30)
meta.paragraph_format.space_after = Pt(30)
toc = first.insert_paragraph_before('Περιεχόμενα')
toc.paragraph_format.page_break_before = True
toc.paragraph_format.space_after = Pt(16)
toc.runs[0].font.size = Pt(23)
toc.runs[0].font.bold = True
toc.runs[0].font.color.rgb = RGBColor.from_string('63289E')
for i, heading in enumerate(headings):
    anchor = f'quizjoy_section_{i}'
    start = OxmlElement('w:bookmarkStart')
    start.set(qn('w:id'), str(50000 + i))
    start.set(qn('w:name'), anchor)
    end = OxmlElement('w:bookmarkEnd')
    end.set(qn('w:id'), str(50000 + i))
    heading._p.insert(0, start)
    heading._p.append(end)
    entry = first.insert_paragraph_before()
    entry.paragraph_format.space_after = Pt(3)
    entry.paragraph_format.line_spacing = 1.1
    entry.paragraph_format.left_indent = Cm(0.4) if heading.style.name == 'Heading 2' else Cm(0)
    hyperlink = OxmlElement('w:hyperlink')
    hyperlink.set(qn('w:anchor'), anchor)
    run = OxmlElement('w:r')
    props = OxmlElement('w:rPr')
    color = OxmlElement('w:color'); color.set(qn('w:val'), '63289E'); props.append(color)
    size = OxmlElement('w:sz'); size.set(qn('w:val'), '18'); props.append(size)
    if heading.style.name == 'Heading 1':
        props.append(OxmlElement('w:b'))
    run.append(props)
    text = OxmlElement('w:t'); text.text = heading.text.replace('\t', ' '); run.append(text)
    hyperlink.append(run)
    entry._p.append(hyperlink)
for table in doc.tables:
    if table.rows:
        repeat = OxmlElement('w:tblHeader')
        table.rows[0]._tr.get_or_add_trPr().append(repeat)
    for row in table.rows:
        for cell in row.cells:
            for paragraph in cell.paragraphs:
                paragraph.paragraph_format.space_after = Pt(4)
                for run in paragraph.runs:
                    run.font.size = Pt(9)
for image in doc.inline_shapes:
    scale = min(1, Cm(17.4) / image.width, Cm(18) / image.height)
    image.width = int(image.width * scale)
    image.height = int(image.height * scale)
doc.save(OUTPUT)
print(f'Created {OUTPUT.name}: {len(headings)} chapter/subsection headings, {len(doc.tables)} tables, {len(doc.inline_shapes)} illustrations.')
