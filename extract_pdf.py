#!/usr/bin/env python3
import subprocess

result = subprocess.run(['pdftotext', '/home/daniel-s/site/1.pdf', '/tmp/book_text.txt'], capture_output=True, text=True)
print(f"Exit code: {result.returncode}")
print(f"Stdout: {result.stdout}")
print(f"Stderr: {result.stderr}")