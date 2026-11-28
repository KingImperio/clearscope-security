import http.server, socketserver, os
os.chdir('/tmp/opencode/demo')
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Deliberately do NOT send X-Frame-Options — we're demonstrating the victim site's lack of it
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()
socketserver.TCPServer.allow_reuse_address = True
with socketserver.ThreadingTCPServer(("127.0.0.1", 8790), H) as httpd:
    print("Demo server on http://localhost:8790")
    httpd.serve_forever()
