"""Extract only named curriculum, paper and marking-scheme links from reviewed official HTML snapshots.
Usage: python3 scripts/cbse_catalog.py /path/to/metadata-snapshots > .cache/cbse.json
No file paths or subject names are inferred from a textbook code.
"""
import datetime, html, json, re, sys
from pathlib import Path
from urllib.parse import urljoin
root='https://cbseacademic.nic.in/'
folder=Path(sys.argv[1])
rows={}
existing=json.load(open('data/resources.json'))
seen={r['url'].lower() for r in existing}
def read(name):
    return re.sub(r'<!--.*?-->','',(folder/name).read_text(errors='replace'),flags=re.S)
def strip(s):
    return ' '.join(html.unescape(re.sub('<[^>]+>',' ',s)).split()).strip(' -')
def add(href,subject,desc,kind,grades,year,origin,medium=None):
    url=urljoin(root,href.strip()).replace(' ','%20')
    if not (url.startswith(root+'web_material/') and url.lower().endswith('.pdf') and subject):return
    if subject=='Reading Material':return
    if subject in ('Course A','Course B') and '/Urdu' in url:subject='Urdu '+subject
    subject=subject.replace('Communiucative','Communicative').replace('Infomatics','Informatics')
    if url.lower() in seen:return
    if url.lower() in rows:
        r=rows[url.lower()]
        if r['subject']==subject:r['grades']=sorted(set(grades+r['grades']))
        return
    rows[url.lower()]=dict(id='cb-'+str(max([int(r['id'][3:]) for r in existing if re.fullmatch(r'cb-[0-9]+',r['id'])]+[0])+len(rows)+1),title=subject+' '+desc,kind=kind,board='CBSE',grades=grades,publisher='CBSE Academic',url=url,year=year,languages=medium or [],subject=subject,stream='',exam='',chapter='',license='Link only',verified=datetime.date.today().isoformat(),review='Official index · '+root+origin,availability='See link audit')
for href,title in re.findall(r'<a\b[^>]*href="([^"]+)"[^>]*>(.*?)</a>',read('cb.html'),re.S|re.I):
    if href in ('#collapse3','#collapse2','#collapse1') and 'Curriculum' in title:
        grades={'#collapse3':[9],'#collapse2':[10],'#collapse1':[11,12]}[href]
    if 'web_material/CurriculumMain27/' in href and 'Introduction' not in title and 'Curriculum_Sec' not in href:
        add(href,strip(title),'syllabus','syllabus',grades,'2026-27','curriculum_2027.html')
archive=read('archive.html')
files={'c10.html':'sqp_classx_2026-27.html','c12.html':'SQP_CLASSXii_2026-27.html'}
for name in re.findall(r'href="(SQP_CLASSX(?:II)?_202[345]-\d\d\.html)"',archive,re.I):
    if (folder/name).is_file():files[name]=name
for file,origin in files.items():
    grade=12 if 'xii_' in origin.lower() else 10
    year=origin.split('_')[-1][:7]
    source=read(file)
    if year[:4] not in source.split('</title>')[0]:continue
    for row in re.findall(r'<tr\b[^>]*>(.*?)</tr>',source,re.I|re.S):
        cells=re.findall(r'<td\b[^>]*>(.*?)</td>',row,re.I|re.S)
        if len(cells)<3:continue
        subject=strip(cells[0])
        if len(subject)>85 or not subject: continue
        for cell in cells[1:]:
            for href,label in re.findall(r'<a\b[^>]*href="([^"]+)"[^>]*>(.*?)</a>',cell,re.S|re.I):
                if ('ClassXII_' if grade==12 else 'ClassX_').lower()+year.replace('-','_') not in href.lower(): continue
                if 'sqp' in strip(label).lower() or 'SQP' in href.split('/')[-1]: desc='sample paper'
                elif strip(label).upper()=='MS' or '-MS' in href.split('/')[-1].upper():desc='marking scheme'
                else:continue
                medium=['Hindi'] if re.search(r'[_-]hi\.pdf',href,re.I) else []
                add(href,subject,desc,'samples',[grade],year,origin,medium)
print(json.dumps(list(rows.values()),ensure_ascii=False,indent=2))

