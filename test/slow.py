# server di prova: ritardo impostabile con /__d/<secondi>, file che falliscono con /__f/<nome>. Uso: slow.py cartella porta
import http.server,time,os,sys
D=[0];F=['']
class H(http.server.SimpleHTTPRequestHandler):
    def do_GET(s):
        if s.path.startswith('/__d/'): D[0]=float(s.path[5:]);s.send_response(200);s.end_headers();return
        if s.path.startswith('/__f/'): F[0]=s.path[5:];s.send_response(200);s.end_headers();return
        time.sleep(D[0])
        if F[0] and F[0] in s.path: s.send_response(500);s.end_headers();return
        super().do_GET()
    def log_message(s,*a):pass
os.chdir(sys.argv[1]);http.server.ThreadingHTTPServer(('127.0.0.1',int(sys.argv[2])),H).serve_forever()
