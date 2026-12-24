"""Polite, resumable metadata checks. Run only with a staff-reviewed host list."""
import concurrent.futures as pool
import datetime, json, os, time, urllib.error, urllib.parse, urllib.request, urllib.robotparser
from pathlib import Path

agent = 'BharatStudyHub/1.0 (educational link verification)'
audit = Path('data/checks.json')
now = datetime.datetime.now(datetime.timezone.utc)
checks = json.loads(audit.read_text()) if audit.exists() else {}
allowed = set(Path('data/domains.txt').read_text().splitlines())
groups = {}
for table in ('resources', 'boards'):
    for record in json.loads(Path('data/'+table+'.json').read_text()):
        url = record['url']
        parts = urllib.parse.urlsplit(url)
        if parts.scheme != 'https' or parts.netloc not in allowed or parts.username:
            raise ValueError('Unreviewed URL '+url)
        if os.getenv('CHECK_HOST') and parts.netloc!=os.getenv('CHECK_HOST'):continue
        last = checks.get(url, {}).get('time')
        if last and not (os.getenv('RETRY_PENDING') and checks[url]['status'] in ('Pending','Redirect','Robots check inconclusive')) and (now - datetime.datetime.fromisoformat(last)).days < int(os.getenv('MAX_DAYS','7')):
            continue
        groups.setdefault(parts.netloc, set()).add(url)

class StopRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None

def get(url, limit):
    req = urllib.request.Request(url,headers={'User-Agent':agent})
    try:
        with urllib.request.build_opener(StopRedirect).open(req, timeout=10) as r:
            return r.status, r.read(limit), r.headers.get_content_type()
    except urllib.error.HTTPError as e:
        return e.code, b'', ''
    except (OSError, ValueError) as e:
        return 0, b'', ''

def group(item):
    host, urls = item
    rp = urllib.robotparser.RobotFileParser()
    code, data, mime = get('https://'+host+'/robots.txt', 200000)
    rp.parse(data.decode('utf-8','replace').splitlines())
    pause = max(2, int(os.getenv('MIN_PAUSE', '2')), rp.crawl_delay(agent) or 0)
    rate = rp.request_rate(agent)
    if rate:
        pause = max(pause, rate.seconds / max(rate.requests,1))
    results = {}
    # Process never-checked destinations first, then the oldest checks.
    queue = sorted(urls, key=lambda u:(checks.get(u, {}).get("time", ""), u))
    for url in queue[:max(1, min(100, int(os.getenv('BATCH_PER_HOST','60'))))]:
        if code not in (200,404,410) or (code==200 and mime=='text/html'):
            result = 'Robots check inconclusive'
        elif not rp.can_fetch(agent,url):
            result = 'Restricted'
        else:
            time.sleep(pause)
            status, body, kind = get(url, 2048)
            result = ('Reachable' if status==200 and body else 'Broken' if status in (404,410)
                else 'Redirect' if 300<=status<400 else 'Restricted' if status in (401,403)
                else 'Pending')
            if url.lower().endswith('.pdf') and result=='Reachable' and not body.startswith(b'%PDF'):
                result = 'Check format'
        results[url] = {'time':now.isoformat(timespec='seconds'), 'status':result}
        if result not in ('Robots check inconclusive','Restricted'):
            results[url]['http'] = status
            if status in (429,503):
                print('Stopped on', host, status, 'leaving unattempted URLs in the queue', flush=True)
                break
    return results

with pool.ThreadPoolExecutor(max_workers=4) as workers:
    for future in pool.as_completed([workers.submit(group,it) for it in groups.items()]):
        batch = future.result()
        checks.update(batch)
        print(next(iter(batch)), len(batch), flush=True)
        tmp = audit.with_suffix('.part')
        tmp.write_text(json.dumps(checks,indent=2,sort_keys=True)+'\n')
        tmp.replace(audit)
print('Cached', len(checks), 'checks')
