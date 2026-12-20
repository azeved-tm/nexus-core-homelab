"""Ensaio opcional de terminal e HTTPS em loopback. Requer OpenSSL 3 e Node 22+."""
from pathlib import Path
import pty,os,subprocess as sp,threading,ssl,json,secrets,select,time,signal,tempfile
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
base=Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as temp:
 d=Path(temp)
 env={**os.environ,'HOME':str(d)}
 env.pop('NODE_OPTIONS',None)
 secret='fiction@local!test='+secrets.token_hex(16)
 sp.run(['openssl','req','-x509','-newkey','rsa:2048','-sha256','-nodes','-days','1','-subj','/CN=localhost','-addext','subjectAltName=IP:127.0.0.1','-keyout',d/'key','-out',d/'cert'],check=True,capture_output=True)
 calls=[]
 class Stub(BaseHTTPRequestHandler):
  def log_message(self,*a):pass
  def do_GET(self):
   if self.headers.get('Authorization')!='PVEAPIToken='+secret:
    self.send_error(401);return
   assert self.path=='/api2/json/cluster/resources'
   calls.append(time.monotonic())
   body=json.loads((base/'tests/cluster.json').read_text())
   if len(calls)>=2:body['data'][0]['status']='offline'
   self.send_response(200);self.send_header('Content-Type','application/json');self.end_headers();self.wfile.write(json.dumps(body).encode())
 server=ThreadingHTTPServer(('127.0.0.1',0),Stub)
 ctx=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER);ctx.load_cert_chain(d/'cert',d/'key')
 server.socket=ctx.wrap_socket(server.socket,server_side=True)
 threading.Thread(target=server.serve_forever,daemon=True).start()
 master,slave=pty.openpty()
 command=['node',str(base/'integrar.cjs')]
 p=sp.Popen(command,env=env,stdin=slave,stdout=slave,stderr=slave)
 os.close(slave)
 def expect(t):
  txt=b'';end=time.monotonic()+15
  while time.monotonic()<end:
   if select.select([master],[],[],1)[0]:
    txt+=os.read(master,65536)
    assert secret.encode() not in txt
    if t.encode() in txt:return
  raise RuntimeError('prompt ausente '+t)
 try:
  time.sleep(1.05)
  for s in ['https://127.0.0.1:'+str(server.server_port),'Ficcao', '5',str(d/'cert'),secret]:
   expect(' > ');os.write(master,s.encode()+b'\n')
  expect('Gravado')
  dest=d/'.nexus-privado'/'nexus-feed.json'
  one=json.loads(dest.read_bytes())
  expect('Gravado')
  two=json.loads(dest.read_bytes())
  assert len(calls)==2 and calls[1]-calls[0]>=4.9
  assert one['items'][0]['state']=='Online' and two['items'][0]['state']=='Indisponível confirmado'
  assert one['items'][0]['id']==two['items'][0]['id']
  assert secret.encode() not in dest.read_bytes()
  print('Entrada oculta, TLS e duas leituras com IDs estáveis passaram.')
  p.send_signal(signal.SIGINT);p.wait(4)
  time.sleep(1.1)
  q=sp.run(command+['--uma'],env=env,check=True,capture_output=True,timeout=10)
  assert len(calls)==3 and secret.encode() not in q.stdout+q.stderr
  print('Retomada pela configuração privada passou.')
  backup=dest.read_bytes()
  folder=dest.parent
  rejected='fiction@local!test='+secrets.token_hex(16)
  (folder/'leitura').write_text(rejected)
  def refused(reason):
   result=sp.run(command+['--uma'],env=env,capture_output=True,timeout=15)
   assert result.returncode!=0 and reason.encode() in result.stderr
   assert all(v.encode() not in result.stdout+result.stderr for v in (secret,rejected))
   assert dest.read_bytes()==backup and len(calls)==3
  refused('401/403')
  (folder/'leitura').write_text(secret)
  cfg=folder/'config.json'
  setup=json.loads(cfg.read_bytes())
  setup.pop('caFile')
  cfg.write_text(json.dumps(setup))
  refused('TLS')
  print('Credencial inválida e CA desconhecida recusadas, cópia anterior preservada.')
 finally:
  os.close(master)
  if p.poll() is None:p.terminate();p.wait()
  server.shutdown();server.server_close()
