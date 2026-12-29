import pypdf
import re
import json
import os

pdf_path = r'D:\GAME_ERP\[studocu.com] - ĐỀ THI TRẮC NGHIỆM KHÁCH QUAN ERP - BỘ CÂU HỎI ÔN TẬP.pdf'
reader = pypdf.PdfReader(pdf_path)

os.makedirs(r'D:\GAME_ERP\public\diagrams', exist_ok=True)
os.makedirs(r'D:\GAME_ERP\src\data', exist_ok=True)

# 1. Extract all diagram images by page
page_diagrams = {}
for i, page in enumerate(reader.pages):
    if i == 0:
        continue
    pnum = i + 1
    imgs = [im for im in page.images if im.name not in ('I1.png', 'I2.png')]
    saved = []
    for idx, im in enumerate(imgs):
        ext = os.path.splitext(im.name)[1] or '.png'
        fname = f'p{pnum}_{idx+1}{ext}'
        out_path = os.path.join(r'D:\GAME_ERP\public\diagrams', fname)
        with open(out_path, 'wb') as f:
            f.write(im.data)
        saved.append(f'/diagrams/{fname}')
    if saved:
        page_diagrams[pnum] = saved

# 2. Extract cleaned text
all_lines = []
for i, page in enumerate(reader.pages):
    if i == 0:
        continue
    txt = page.extract_text() or ''
    for line in txt.splitlines():
        s = line.strip()
        if not s:
            continue
        if s in (
            '2021-ERP-THAM KHẢO',
            'BỘ CÂU HỎI ÔN TẬP',
            'ĐỀ THI TRẮC NGHIỆM KHÁCH QUAN',
            'STT',
            'Câu hỏi',
            'Ghi chú',
            'STT Câu hỏi Ghi chú',
            'Scan to open on Studeersnel',
        ):
            continue
        if s.startswith('Downloaded by ') or s.startswith('lOMoARcPSD|') or s.startswith('Studocu is not sponsored'):
            continue
        all_lines.append(s)

full = '\n'.join(all_lines)

meta_pattern = re.compile(
    r'Đáp án\s+Điểm\s+Mức độ\s+Thuộc chương\s+Thời gian làm bài\s+Hình thức thể hiện\s*\n([^\n]+)'
)
matches = list(meta_pattern.finditer(full))

questions = []
prev_end = 0
for idx, m in enumerate(matches):
    block = full[prev_end:m.start()].strip()
    meta_vals = m.group(1).strip().split()
    prev_end = m.end()

    stt = None
    body = block
    m_start = re.match(r'^(\d{1,3})\s+([\s\S]+)$', block)
    if m_start:
        stt = int(m_start.group(1))
        body = m_start.group(2).strip()
    else:
        m_mid = re.search(r'(?:^|\n)(\d{1,3})(?:\s+|\n)(?=Lựa chọn)', block)
        if m_mid:
            stt = int(m_mid.group(1))
            body = (block[:m_mid.start()] + '\n' + block[m_mid.end():]).strip()

    if stt is None:
        print('FAILED STT:', idx, block[:120])
        continue

    opt_splits = re.split(r'Lựa chọn\s+([1-4])\s*', body)
    if len(opt_splits) != 9:
        print('FAILED OPTS:', stt, len(opt_splits), body[:150])
        continue

    q_text = ' '.join(opt_splits[0].split())
    opts = [' '.join(opt_splits[k + 1].split()) for k in range(1, 9, 2)]

    ans = int(meta_vals[0])
    pts = float(meta_vals[1].replace(',', '.'))
    diff = int(meta_vals[2])
    chap_str = meta_vals[3]
    chap = int(chap_str.split('.')[0]) if '.' in chap_str else int(chap_str)
    time_min = float(meta_vals[4].replace(',', '.')) if len(meta_vals) > 4 else 1.0

    questions.append({
        'id': stt,
        'question': q_text,
        'options': opts,
        'answer': ans - 1,
        'points': pts,
        'difficulty': min(3, max(1, diff)),
        'rawDifficulty': diff,
        'chapter': chap,
        'timeMin': time_min,
        'images': [],
    })

diagram_map = {
    29: ['/diagrams/p8_1.png'],
    30: ['/diagrams/p9_1.png', '/diagrams/p9_2.png'],
    40: ['/diagrams/p12_1.jpg'],
    41: ['/diagrams/p12_2.jpg'],
    42: ['/diagrams/p13_1.jpg'],
    43: ['/diagrams/p13_2.jpg'],
    57: ['/diagrams/p16_1.jpg'],
    58: ['/diagrams/p17_1.png'],
    93: ['/diagrams/p26_1.jpg'],
    94: ['/diagrams/p26_1.jpg'],
    95: ['/diagrams/p27_1.jpg'],
    96: ['/diagrams/p28_1.jpg'],
    97: ['/diagrams/p29_1.jpg'],
    133: ['/diagrams/p38_1.jpg'],
    134: ['/diagrams/p38_1.jpg'],
    137: ['/diagrams/p40_1.jpg'],
    151: ['/diagrams/p43_1.jpg'],
    157: ['/diagrams/p44_1.jpg'],
    158: ['/diagrams/p45_1.jpg'],
    159: ['/diagrams/p46_1.jpg'],
    161: ['/diagrams/p47_1.jpg'],
    172: ['/diagrams/p49_1.jpg'],
    174: ['/diagrams/p50_1.jpg'],
    175: ['/diagrams/p51_1.jpg'],
    179: ['/diagrams/p53_1.jpg'],
    181: ['/diagrams/p54_1.jpg'],
    183: ['/diagrams/p55_1.jpg'],
    185: ['/diagrams/p56_1.jpg'],
    187: ['/diagrams/p57_1.jpg'],
    188: ['/diagrams/p58_1.jpg'],
    195: ['/diagrams/p60_1.png'],
    196: ['/diagrams/p60_1.png'],
    197: ['/diagrams/p60_1.png'],
    199: ['/diagrams/p61_1.jpg'],
    200: ['/diagrams/p61_1.jpg'],
}

for q in questions:
    if q['id'] in diagram_map:
        q['images'] = diagram_map[q['id']]

unmapped = [
    q['id']
    for q in questions
    if any(k in q['question'].lower() for k in ['hình', 'sơ đồ', 'biểu đồ', 'ở trên'])
    and not q['images']
]
print('Total questions parsed:', len(questions))
print('Questions with diagrams:', sum(1 for q in questions if q['images']))
print('Potentially unmapped visual questions:', unmapped)
for uid in unmapped:
    q = next(x for x in questions if x['id'] == uid)
    qtext = q['question'][:110]
    print(f'  Q{uid}: {qtext}')

with open(r'D:\GAME_ERP\src\data\questions.json', 'w', encoding='utf-8') as f:
    json.dump(questions, f, ensure_ascii=False, indent=2)
print('Saved src/data/questions.json successfully!')
