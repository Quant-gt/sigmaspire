import os

items = []
total_size = 0
for entry in os.scandir('.'):
    if entry.is_dir(follow_symlinks=False):
        d_size = 0
        for root, dirs, files in os.walk(entry.path):
            for f in files:
                try:
                    fp = os.path.join(root, f)
                    d_size += os.path.getsize(fp)
                except Exception:
                    pass
        items.append((entry.name, 'DIR', d_size))
        total_size += d_size
    else:
        try:
            f_size = os.path.getsize(entry.path)
            items.append((entry.name, 'FILE', f_size))
            total_size += f_size
        except Exception:
            pass

items.sort(key=lambda x: x[2], reverse=True)
print(f"Total Size: {total_size / (1024*1024):.2f} MB\n")
print(f"{'Name':<35} {'Type':<6} {'Size (MB)':>10}")
print('-' * 55)
for name, kind, sz in items:
    sz_mb = sz / (1024*1024)
    if sz_mb > 0.05:
        print(f"{name:<35} {kind:<6} {sz_mb:>10.2f} MB")
