
import re

def check_entire_file(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Check balance of <template>, <script>, <style>
    blocks = ['template', 'script', 'style']
    results = []
    for block in blocks:
        opens = content.count(f'<{block}')
        closes = content.count(f'</{block}>')
        results.append(f"{block.upper()}: opens={opens}, closes={closes}, diff={opens - closes}")
    
    # Check inner template tags
    start_idx = content.find('<template>')
    style_idx = content.find('<style')
    end_idx = content.rfind('</template>', 0, style_idx)
    
    if start_idx != -1 and end_idx != -1:
        template = content[start_idx + 10 : end_idx]
        div_opens = template.count('<div ') + template.count('<div\n') + template.count('<div\t') + template.count('<div>')
        div_closes = template.count('</div>')
        results.append(f"INNER DIV: opens={div_opens}, closes={div_closes}, diff={div_opens - div_closes}")

    with open('d:/WORK/TaHo-SocialNetwork/socialv-lite/vue-app/src/components/tag_results.txt', 'w', encoding='utf-8') as f:
        f.write("\n".join(results))

check_entire_file('d:/WORK/TaHo-SocialNetwork/socialv-lite/vue-app/src/components/ReviewItem.vue')
