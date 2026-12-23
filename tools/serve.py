"""Static server for local play: python3 tools/serve.py [port]. The stock http.server only queues 5 connections and
resets the rest, which can drop one of the game's modules when a browser asks for all of them at once."""
import os
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote


class Handler(SimpleHTTPRequestHandler):
    def send_head(self):
        # never serve hidden files or folders (.git, .aglit, .env ...), however the path is spelled
        path = unquote(self.path.split('?', 1)[0].split('#', 1)[0]).replace('\\', '/')
        if any(part.startswith('.') for part in path.split('/') if part):
            self.send_error(404)
            return None
        return super().send_head()

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()


class Server(ThreadingHTTPServer):
    request_queue_size = 128
    daemon_threads = True


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    Server(('127.0.0.1', port), partial(Handler, directory=root)).serve_forever()
