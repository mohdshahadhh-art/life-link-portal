import os

def update_index(path):
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()

    target = '<li><a class="nav-link" id="nav-profile" onclick="navigate(\'profile\')">My Profile</a></li>'
    replacement = '''<li><a class="nav-link" id="nav-profile" onclick="navigate('profile')">My Profile</a></li>
          <li><a class="nav-link" href="/presentation.html" target="_blank" style="color: #dc2626; font-weight: 800;">📊 Presentation</a></li>'''

    if target in content:
        content = content.replace(target, replacement)

    target_auth = '<div id="auth-buttons-container">'
    replacement_auth = '''<div style="display: flex; align-items: center; gap: 8px;">
        <a href="/download-ppt" download="LifeLink_Presentation.pptx" class="btn btn-outline btn-sm" style="text-decoration: none; font-weight: 700; white-space: nowrap;">📥 Download PPT</a>
        <div id="auth-buttons-container">'''

    if target_auth in content and 'Download PPT' not in content:
        content = content.replace(target_auth, replacement_auth, 1)
        # Also close the extra wrapping div before </header>
        content = content.replace('      </div>\n    </div>\n  </header>', '      </div>\n      </div>\n    </div>\n  </header>')

    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f"Updated {path}")

update_index('public/index.html')
update_index('index.html')
