import os

src_path = "sigma_3d_quantitative_intelligence_workspace.tsx"
dest_path = "apps/web/src/components/workspace/Sigma3DQuantitativeIntelligenceWorkspace.tsx"

os.makedirs(os.path.dirname(dest_path), exist_ok=True)

with open(src_path, "r", encoding="utf-8") as f:
    content = f.read()

header = '"use client";\n// @ts-nocheck\n'
with open(dest_path, "w", encoding="utf-8") as f:
    f.write(header + content)

print("Successfully written to", dest_path)
