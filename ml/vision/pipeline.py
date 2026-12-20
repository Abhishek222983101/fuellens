"""Vision baseline on the public WoodChip-MC dataset (Zenodo 10.5281/zenodo.14767972). CPU, MobileNetV2 transfer regression.
Honest scope: wood chips, not Indian husk; near-duplicate images mean the in-domain split is optimistic; the cross-source number is the one to trust.
Run via ml/vision/run.sh. Exit 3 = could not infer labels (inspect data/raw/woodchip_mc)."""
import json, os, re, sys, random, zipfile, subprocess, urllib.request, pathlib, math
ROOT = pathlib.Path(__file__).resolve().parents[2]; RAW = ROOT / "data/raw/woodchip_mc"; OUT = ROOT / "ml/out/vision"; WEB = ROOT / "apps/web/public/eval"
for d in (RAW, OUT, WEB): d.mkdir(parents=True, exist_ok=True)
REC = "14767972"
def fetch():
    if any(RAW.rglob("*.jpg")) or any(RAW.rglob("*.png")): return
    meta = json.load(urllib.request.urlopen(f"https://zenodo.org/api/records/{REC}", timeout=60))
    files = meta["files"]; total = sum(f["size"] for f in files); print("files", [(f["key"], f["size"]) for f in files])
    free = os.statvfs(RAW).f_bavail * os.statvfs(RAW).f_frsize
    if total > 2.0e9 or total * 2.2 > free: sys.exit(f"dataset {total/1e9:.1f} GB vs {free/1e9:.1f} GB free: aborting to protect the disk")
    for f in files:
        dst = RAW / f["key"]
        for _ in range(30):
            if dst.exists() and dst.stat().st_size == f["size"]: break
            if dst.exists(): dst.unlink()
            subprocess.run(["curl", "-L", "-sS", "--fail", "--retry", "5", "--retry-all-errors", "--retry-delay", "10", "-o", str(dst), f["links"]["self"]])
        if dst.stat().st_size != f["size"]: sys.exit("download incomplete")
        if dst.suffix == ".zip": zipfile.ZipFile(dst).extractall(RAW); dst.unlink()
def label_of(p: pathlib.Path):
    """Label = the purely numeric folder just above container_k: the rounded oven-dry moisture of that container group (see moisture_labelling.xlsx)."""
    for part in reversed(p.relative_to(RAW).parts[:-1]):
        if re.fullmatch(r"\d+(\.\d+)?", part) and 0 <= float(part) <= 100: return float(part)
    return None
def source_of(p):
    for part in p.relative_to(RAW).parts[:-1]:
        m = re.search(r"(source|src|batch)\D*(\d)", part, re.I)
        if m: return m.group(1).lower() + m.group(2)
    return "src0"
def main():
    fetch()
    imgs = sorted([p for p in RAW.rglob("*") if p.suffix.lower() in (".jpg", ".jpeg", ".png")])
    data = [(p, label_of(p), source_of(p)) for p in imgs]; lab = [d for d in data if d[1] is not None]
    print("images", len(imgs), "labelled", len(lab), "sources", sorted({d[2] for d in lab}))
    if len(lab) < 200:
        for p in imgs[:15]: print(p.relative_to(RAW))
        sys.exit(3)
    import numpy as np, torch, torch.nn as nn
    from PIL import Image
    import torchvision
    from torchvision import transforms as T
    torch.manual_seed(7); random.seed(7); np.random.seed(7)
    tf_tr = T.Compose([T.Resize((224, 224)), T.RandomHorizontalFlip(), T.RandomVerticalFlip(), T.ColorJitter(0.25, 0.25, 0.2), T.ToTensor(), T.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])])
    tf_ev = T.Compose([T.Resize((224, 224)), T.ToTensor(), T.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])])
    srcs = sorted({d[2] for d in lab}); held = srcs[-1] if len(srcs) > 1 else None
    pool = [d for d in lab if d[2] != held]; test_x = [d for d in lab if d[2] == held] if held else []
    groups = {}
    for d in pool: groups.setdefault(d[0].parent, []).append(d)   # split by container: near-duplicate images never straddle splits
    keys = sorted(groups, key=str); random.shuffle(keys); n = len(keys)
    tr, cal, te = ([x for k in keys[a:b] for x in groups[k]] for a, b in ((0, int(.7 * n)), (int(.7 * n), int(.85 * n)), (int(.85 * n), n)))
    class DS(torch.utils.data.Dataset):
        def __init__(s, items, tf): s.i, s.tf = items, tf
        def __len__(s): return len(s.i)
        def __getitem__(s, k): p, y, _ = s.i[k]; return s.tf(Image.open(p).convert("RGB")), torch.tensor(y / 100.0, dtype=torch.float32)
    m = torchvision.models.mobilenet_v2(weights=torchvision.models.MobileNet_V2_Weights.DEFAULT); m.classifier = nn.Sequential(nn.Dropout(.2), nn.Linear(1280, 1))
    opt = torch.optim.AdamW([{"params": m.features.parameters(), "lr": 3e-5}, {"params": m.classifier.parameters(), "lr": 3e-4}], weight_decay=1e-4)
    dl = torch.utils.data.DataLoader(DS(tr, tf_tr), batch_size=32, shuffle=True, num_workers=2)
    EPOCHS = int(os.environ.get("EPOCHS", 8))
    for ep in range(EPOCHS):
        m.train(); tot = 0
        for x, y in dl: opt.zero_grad(); l = nn.functional.smooth_l1_loss(m(x).squeeze(1), y, beta=0.05); l.backward(); opt.step(); tot += l.item() * len(y)
        print("epoch", ep + 1, "loss", round(tot / len(tr), 5), flush=True)
    def pred(items):
        m.eval(); out = []
        with torch.no_grad():
            for x, _ in torch.utils.data.DataLoader(DS(items, tf_ev), batch_size=64): out += (m(x).squeeze(1) * 100).tolist()
        return np.array(out), np.array([d[1] for d in items])
    def stats(items):
        if not items: return None
        p, y = pred(items); e = p - y; return {"n": len(items), "mae": float(np.abs(e).mean()), "rmse": float(math.sqrt((e ** 2).mean())), "r2": float(1 - (e ** 2).sum() / ((y - y.mean()) ** 2).sum())}
    pc, yc = pred(cal); q = float(np.sort(np.abs(pc - yc))[min(len(pc) - 1, math.ceil((len(pc) + 1) * 0.9) - 1)])
    def cov(items):
        if not items: return None
        p, y = pred(items); return float((np.abs(p - y) <= q).mean())
    base = float(np.abs(np.array([d[1] for d in te]) - np.mean([d[1] for d in tr])).mean()) if te else None
    res = {"dataset": "WoodChip-MC (wood chips, oven-dry labels)", "scope_note": "wood chips, not Indian husk. Splits are by container. Labels are rounded oven-dry group means from the dataset folders (label noise about 1 pt)", "epochs": EPOCHS, "held_out_source": held,
           "in_domain_test": stats(te), "cross_source_test": stats(test_x), "mean_predictor_mae_in_domain": base, "conformal_halfwidth_pts_90": q, "coverage_in_domain": cov(te), "coverage_cross_source": cov(test_x), "labelled_images": len(lab), "simulated": False}
    (OUT / "metrics.json").write_text(json.dumps(res, indent=1)); (WEB / "vision.json").write_text(json.dumps(res, indent=1)); torch.save(m.state_dict(), OUT / "mobilenetv2.pt"); print(json.dumps(res, indent=1))
if __name__ == "__main__": main()
