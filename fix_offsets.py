import re

with open('frontend/app/solutions/[slug]/page.tsx', 'r') as f:
    text = f.read()

text = re.sub(r'sticky top-\[160px\]', 'sticky top-[176px]', text)
text = re.sub(r'max-h-\[calc\(100vh-170px\)\]', 'max-h-[calc(100vh-190px)]', text)

with open('frontend/app/solutions/[slug]/page.tsx', 'w') as f:
    f.write(text)

with open('frontend/components/public/ScrollSpy.tsx', 'r') as f:
    spy_text = f.read()

spy_text = re.sub(r'const scrollPosition = window.scrollY \+ 180;', 'const scrollPosition = window.scrollY + 200;', spy_text)
spy_text = re.sub(r'const offset = 150;', 'const offset = 170;', spy_text)

with open('frontend/components/public/ScrollSpy.tsx', 'w') as f:
    f.write(spy_text)
