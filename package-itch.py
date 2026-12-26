"""Build an HTML5 ZIP with an explicit index.html, local assets and no offline installer."""
from pathlib import Path
import re,sys,zipfile,os
root=Path(__file__).resolve().parent
def files(name):
    return re.search("(?:files|media)='([^']+)'",(root/name).read_text()).group(1).split()
bundle={path.split('?')[0] for path in files('sw.js')+files('offline.js') if path!='./'}
bundle.update(['listen.html','listen.js','SOUND.md','field-a.md','field-b.md','audio10-notes.md','audio11-notes.md','audio12-notes.md','audio14-notes.md','audio14-prompts.json','audio13-notes.md','audio13-prompts.json','REFERENCES.md','BRUSH-REFERENCES.md','CREDITS.txt'])
bundle.discard('sw.js')
for name in sorted(bundle):
    assert '/' not in name and (root/name).is_file(),name
    if not name.endswith(('.js','.html')):continue
    for dependency in re.findall(r"""(?:from |src=|href=)['"](?:\./)?([\w.-]+\.(?:json|js|css|webp))""",(root/name).read_text()):
        assert dependency in bundle,dependency
target=Path(sys.argv[1] if len(sys.argv)>1 else 'Still-Works-HTML5.zip')
with zipfile.ZipFile(target,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    for name in sorted(bundle):
        data=(root/name).read_bytes()
        if name=='index.html':
            data=data.replace(b'<html lang=',b'<html data-embedded lang=')
        info=zipfile.ZipInfo(name,date_time=(2026,12,26,0,0,0))
        info.compress_type=zipfile.ZIP_DEFLATED
        info.external_attr=0o644<<16
        z.writestr(info,data)
with zipfile.ZipFile(target) as z:
    assert not z.testzip() and 'index.html' in z.namelist()
    print(len(bundle),'files,',sum(i.file_size for i in z.infolist()),'bytes unzipped,',target.stat().st_size,'zipped')
