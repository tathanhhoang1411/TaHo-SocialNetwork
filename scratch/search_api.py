import re

file_path = r'd:\WORK\TaHo-SocialNetwork\assets\index-DkNoADSJ.js'
with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
    content = f.read()
    matches = re.findall(r'.{0,100}baseURL.{0,100}', content)
    for m in matches:
        print(m)
