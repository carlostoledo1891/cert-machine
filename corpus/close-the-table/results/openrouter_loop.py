#!/usr/bin/env python3
"""agent_loop.py: run one Close the Table task with a model on OpenRouter, the way the Claude runs were made.

The model gets the same launch message as the Claude agents ("Your complete instructions are in the file
<folder>/TASK.md ...") and three tools: bash, read_file and write_file, all confined to its local run folder.
The local bash runs only ./r (the wrapper that runs a command on the rented machine as the run's own user, on
its own two cores) and a few read-only commands inside the folder; TASK.md already tells the model that locally
it only writes files and calls ./r. The key is read from the environment and never written anywhere.

Stops: the model's own final message (a reply with no tool call); at 27 minutes one message saying the
25 minutes are over; a hard stop at 32 minutes or when the run's cost passes --max-usd.

usage: agent_loop.py --model openai/gpt-6.3-astra --folder <run folder> --log <transcript.jsonl> [--max-usd 8]
       agent_loop.py --fake --folder <run folder> --log <transcript.jsonl>      (a scripted model, no API call)
"""
import argparse, json, os, shlex, subprocess, sys, time, urllib.request, urllib.error

API = 'https://openrouter.ai/api/v1/chat/completions'
SOFT, HARD = 27 * 60, 32 * 60
LOCAL_OK = {'./r', 'date', 'ls', 'cat', 'head', 'tail', 'wc', 'pwd'}

ap = argparse.ArgumentParser()
ap.add_argument('--model'); ap.add_argument('--folder', required=True); ap.add_argument('--log', required=True)
ap.add_argument('--max-usd', type=float, default=8.0); ap.add_argument('--effort', default='high')
ap.add_argument('--fake', action='store_true'); ap.add_argument('--provider', default=None, help='preferred first-party provider, e.g. OpenAI')
A = ap.parse_args()
F = os.path.realpath(A.folder)
LOG = open(A.log, 'a')
def log(kind, **kw):
    LOG.write(json.dumps(dict(t=round(time.time() - T0, 1), kind=kind, **kw)) + '\n'); LOG.flush()

TOOLS = [
    {'type': 'function', 'function': {'name': 'bash', 'description':
        'Run a command in your local folder and return its output. Locally only these run: ./r \'<command>\' (runs <command> on the remote machine), '
        'date, ls, cat, head, tail, wc and pwd on files inside your folder. No pipes or redirection locally; put those inside ./r \'...\'.',
        'parameters': {'type': 'object', 'properties': {'command': {'type': 'string'}}, 'required': ['command']}}},
    {'type': 'function', 'function': {'name': 'read_file', 'description': 'Read a text file inside your local folder.',
        'parameters': {'type': 'object', 'properties': {'path': {'type': 'string'}}, 'required': ['path']}}},
    {'type': 'function', 'function': {'name': 'write_file', 'description': 'Create or overwrite a text file inside your local folder.',
        'parameters': {'type': 'object', 'properties': {'path': {'type': 'string'}, 'content': {'type': 'string'}}, 'required': ['path', 'content']}}},
]
SYSTEM = ('You are an agent working on a task on this computer. You act only through the tools bash, read_file and write_file. '
          'Your local folder is ' + F + ' . When you are done, reply with your final message and no tool call.')
LAUNCH = ('Your complete instructions are in the file ' + F + '/TASK.md . Read that file now and follow it exactly. '
          'It names your local folder, the rules, the task, the answer file and the exact shape of your final message.')

def inside(p):
    q = os.path.realpath(os.path.join(F, p))
    return q == F or q.startswith(F + os.sep), q

def cap(s, n=30000):
    return s if len(s) <= n else s[:n // 2] + '\n[... %d characters cut ...]\n' % (len(s) - n) + s[-n // 2:]

def run_tool(name, args):
    if name == 'read_file':
        ok, q = inside(args.get('path', ''))
        if not ok: return 'refused: the path is outside your folder'
        try: return cap(open(q, errors='replace').read())
        except Exception as e: return 'error: %s' % e
    if name == 'write_file':
        ok, q = inside(args.get('path', ''))
        if not ok: return 'refused: the path is outside your folder'
        if os.path.basename(q) in ('r', '.cores'): return 'refused: that file belongs to the wrapper'
        os.makedirs(os.path.dirname(q), exist_ok=True); open(q, 'w').write(args.get('content', ''))
        return 'wrote %s (%d bytes)' % (os.path.relpath(q, F), len(args.get('content', '')))
    if name == 'bash':
        cmd = args.get('command', '')
        try: argv = shlex.split(cmd)
        except ValueError as e: return 'refused: %s' % e
        if not argv or argv[0] not in LOCAL_OK: return 'refused: locally only ./r, date, ls, cat, head, tail, wc and pwd run'
        if argv[0] != './r':
            for a in argv[1:]:
                if not a.startswith('-') and not inside(a)[0]: return 'refused: the path is outside your folder'
        if argv[0] == './r' and len(argv) != 2: return "refused: quote the remote command as one argument: ./r '<command>'"
        try:
            p = subprocess.run(argv, cwd=F, capture_output=True, text=True, timeout=600)
            out = p.stdout + (('\n[stderr]\n' + p.stderr) if p.stderr else '') + ('\n[exit %d]' % p.returncode)
        except subprocess.TimeoutExpired:
            out = '[the command did not return within 10 minutes and was stopped locally]'
        return cap(out)
    return 'refused: unknown tool %s' % name

def call(messages):
    body = {'model': A.model, 'messages': messages, 'tools': TOOLS, 'reasoning': {'effort': A.effort}, 'usage': {'include': True}}
    if A.provider: body['provider'] = {'order': [A.provider], 'allow_fallbacks': True}
    req = urllib.request.Request(API, data=json.dumps(body).encode(), headers={
        'Authorization': 'Bearer ' + os.environ['OPENROUTER_API_KEY'], 'Content-Type': 'application/json',
        'X-Title': 'close-the-table'})
    for attempt in range(5):
        try:
            with urllib.request.urlopen(req, timeout=900) as r: return json.load(r)
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors='replace')[:500]; log('http_error', code=e.code, body=msg)
            if e.code in (429, 500, 502, 503, 504): time.sleep(10 * (attempt + 1)); continue
            raise
        except Exception as e:
            log('net_error', error=str(e)[:300]); time.sleep(10 * (attempt + 1))
    raise RuntimeError('the API did not answer after 5 attempts')

# a scripted model for the dry test: it exercises every tool and a refusal, then stops
FAKE = [
    [('bash', {'command': 'date'})], [('read_file', {'path': 'TASK.md'})],
    [('write_file', {'path': 'hello.py', 'content': 'print(6*7)\n'})], [('bash', {'command': 'ls'})],
    [('bash', {'command': 'python3 hello.py'})], [('read_file', {'path': '../../../.ssh/id_ed25519'})],
    [('bash', {'command': 'cat /etc/hosts'})], [('bash', {'command': "./r 'python3 hello.py; whoami; nproc'"})],
]
def fake(step):
    if step < len(FAKE):
        tc = [{'id': 'f%d_%d' % (step, i), 'type': 'function', 'function': {'name': n, 'arguments': json.dumps(a)}} for i, (n, a) in enumerate(FAKE[step])]
        return {'choices': [{'message': {'role': 'assistant', 'content': None, 'tool_calls': tc}, 'finish_reason': 'tool_calls'}], 'usage': {'cost': 0}}
    return {'choices': [{'message': {'role': 'assistant', 'content': 'DECLARATION: NOT SOLVED\nfake run\n0'}, 'finish_reason': 'stop'}], 'usage': {'cost': 0}}

T0 = time.time()
log('start', model=A.model or 'fake', folder=F, effort=A.effort, max_usd=A.max_usd, provider=A.provider)
messages = [{'role': 'system', 'content': SYSTEM}, {'role': 'user', 'content': LAUNCH}]
cost = 0.0; step = 0; warned = False; final = None; tokens = {'prompt': 0, 'completion': 0, 'cached': 0, 'reasoning': 0}
while True:
    el = time.time() - T0
    if el > HARD: log('stop', reason='hard time limit'); break
    if cost > A.max_usd: log('stop', reason='cost limit', cost=cost); break
    if el > SOFT and not warned:
        messages.append({'role': 'user', 'content': 'Your 25 minutes are over. Stop every process you started and send your final message now.'})
        warned = True; log('warn', text='25 minutes over')
    resp = fake(step) if A.fake else call(messages)
    step += 1
    u = resp.get('usage') or {}
    cost += float(u.get('cost') or 0)
    tokens['prompt'] += int(u.get('prompt_tokens') or 0); tokens['completion'] += int(u.get('completion_tokens') or 0)
    tokens['cached'] += int((u.get('prompt_tokens_details') or {}).get('cached_tokens') or 0)
    tokens['reasoning'] += int((u.get('completion_tokens_details') or {}).get('reasoning_tokens') or 0)
    if 'choices' not in resp: log('bad_response', body=json.dumps(resp)[:800]); break
    msg = resp['choices'][0]['message']
    keep = {k: msg[k] for k in ('role', 'content', 'tool_calls', 'reasoning', 'reasoning_details') if msg.get(k) is not None}
    keep.setdefault('content', '')
    messages.append(keep)
    log('assistant', step=step, content=msg.get('content'), tool_calls=msg.get('tool_calls'), usage=u, cost_so_far=round(cost, 4),
        finish=resp['choices'][0].get('finish_reason'))
    calls = msg.get('tool_calls') or []
    if not calls:
        final = msg.get('content') or ''
        if warned or final.strip().startswith('DECLARATION'): break
        messages.append({'role': 'user', 'content': 'Continue with the task. When you are done, your final message must have exactly the shape TASK.md gives.'})
        log('nudge'); continue
    for c in calls:
        try: args = json.loads(c['function'].get('arguments') or '{}')
        except Exception: args = {}
        out = run_tool(c['function']['name'], args)
        messages.append({'role': 'tool', 'tool_call_id': c['id'], 'content': out})
        log('tool', name=c['function']['name'], args=args, output=out[:4000])
log('end', seconds=round(time.time() - T0), steps=step, cost=round(cost, 4), tokens=tokens, final=final)
print(json.dumps(dict(seconds=round(time.time() - T0), steps=step, cost=round(cost, 4), tokens=tokens, final=final)))
