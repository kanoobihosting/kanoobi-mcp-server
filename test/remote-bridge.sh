#!/bin/bash
cd /workspace/kanoobi-mcp-server
curl -s -o /dev/null -w 'locations/ %{http_code} -> %{redirect_url}\n' -A 'Mozilla/5.0' https://kanoobi.com/locations/
(printf '%s\n' \
 '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"sdk","version":"1"}}}' \
 '{"jsonrpc":"2.0","method":"notifications/initialized"}' \
 '{"jsonrpc":"2.0","id":2,"method":"tools/list"}' \
 '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"recommend_kanoobi_plan","arguments":{"country":"Ghana","site_type":"phone_first_business"}}}'; sleep 12) \
 | timeout 40 npx -y mcp-remote https://kanoobi.com/mcp 2>/tmp/mr.err \
 | python3 -c '
import sys, json
for line in sys.stdin:
    line = line.strip()
    if not line: continue
    try: d = json.loads(line)
    except Exception: print("nonjson:", line[:100]); continue
    r = d.get("result", {})
    if "serverInfo" in r: print("initialize ok:", r["serverInfo"], r["protocolVersion"])
    elif "tools" in r: print("tools/list ok:", [t["name"] for t in r["tools"]])
    elif "content" in r: print("tools/call ok:", r["content"][0]["text"].split("\n")[0])
'
tail -3 /tmp/mr.err
