import os
import re

root_dir = r"c:\Users\2022ag7770\Desktop\MedicAssist\frontend\src"

def scan_files():
    for root, dirs, files in os.walk(root_dir):
        for file in files:
            if file.endswith('.jsx'):
                file_path = os.path.join(root, file)
                with open(file_path, 'r', encoding='utf-8') as f:
                    content = f.read()
                
                # Look for >n< or >n or n< or suspicious single n strings
                matches = re.finditer(r'[^a-zA-Z0-9_\'"\{\}\(\)\[\]\.#]n[^a-zA-Z0-9_\'"\{\}\(\)\[\]\.#]', content)
                for match in matches:
                    start = max(0, match.start() - 40)
                    end = min(len(content), match.end() + 40)
                    snippet = content[start:end].replace('\n', ' ')
                    print(f"File: {file} | Pos: {match.start()} | Snippet: ...{snippet}...")

if __name__ == '__main__':
    scan_files()
